import sys
from collections import namedtuple
from subprocess import PIPE, run
from glob import glob

import utils
from pybatch import *

ORGANIZER_VERSION = "1.0.4"  # Fix deleting of V10 backup folder on Windows
MIN_PLUGIN_VERSION = 9
INCLUDE_UNUSED = False
MIN_PLUGIN_VERSION_ALLOWED_TO_COEX = "12.7"
AU_REG_BASE_NAME = "Waves AU Reg Utility"
DEFAULT_PRODUCTS_TO_FILTER = "Insert"
SHELLS_TO_IGNORE = re.compile("WaveShell\\d+.*SoundGridRack") # Pattern of Shells that should be ignored by the organizer

log.setLevel(int(config_vars.get("PYTHON_BATCH_LOG_LEVEL", logging.INFO)))
log.info(f"Organizer version {ORGANIZER_VERSION}")


class WleAux:
    @staticmethod
    def get_licenses(plugins_sorted):
        """ A wle action that runs the licenses command and return a dictionary with the latest licenses"""
        wle_exec = config_vars.get('WLE_EXEC_PATH', None)
        if wle_exec:
            wle_exec = Path(config_vars['WLE_EXEC_PATH'])
        wle_exec_path = Path(config_vars['WLE_EXEC_REL_PATH'])
        latest = {}
        GuidFields = namedtuple('GuidFields', ('guid', 'version', 'expired', 'name'))
        if not os.path.exists(wle_exec):
            log.exception('WLE NOT FOUND IN WAVES MODULES FOLDER!')
            return latest
        stdout = run([str(wle_exec), 'licenses'], stdout=PIPE)
        stdout = stdout.stdout.decode('utf-8')
        if 'failed' in stdout:
            raise RuntimeError(f'Critical license error - failed during sync - {stdout}')
        all_licenses = []
        for line in stdout.split('\n'):
            if 'Antidisestablishmentarianism' in line or not line:
                continue
            try:
                fields = re.search(r'([\S]{36}) ([\S]*) ([\S]*) (.*)', line).groups()
            except AttributeError:
                if line == '\r': pass
            else:
                all_licenses.append(GuidFields(*fields[0:]))

        log.debug(f"Licenses:")
        for license in sorted(all_licenses, key=lambda l: (l.guid, int(l.version.split('.')[0])), reverse=True):
            log.debug(f"* {license.name.strip()} v{license.version}")
            if license.guid not in latest:
                latest[license.guid] = (int(license.version.split('.')[0]), license.name)

        for i in range(0, len(plugins_sorted)):
            for j in range(i + 1, len(plugins_sorted)):
                if plugins_sorted[i]['product_name'] != plugins_sorted[j]['product_name'] and plugins_sorted[i][
                    'guid'] == \
                        plugins_sorted[j]['guid']:
                    plugins_sorted[j]['guid'] += plugins_sorted[j]['product_name']
                    if plugins_sorted[i]['guid'] in latest:
                        latest[plugins_sorted[j]['guid']] = (
                            latest[plugins_sorted[i]['guid']][0], plugins_sorted[j]['product_name'])
        return latest


class AuUtilHelper:
    @staticmethod
    def get_current_au_regutil_path(waves_main_folder, shell_version, shell_enum):

        possible_au_bundle_names = [f'{AU_REG_BASE_NAME} {shell_version}.app', f'{AU_REG_BASE_NAME}.app']
        old_reg_utility = True
        for bundle_name in possible_au_bundle_names:
            au_reg_utility_path = Path(waves_main_folder, f"WaveShells V{shell_version}", bundle_name)
            if au_reg_utility_path.exists():
                log.info("au reg util path is " + au_reg_utility_path.stem)
                old_reg_utility = False
                break
        else:
            au_reg_utility_path = Cleaner.find_resoruces(waves_main_folder / f"WaveShells V{shell_version}",
                                                         shell_enum.replace('WaveShell', AU_REG_BASE_NAME),
                                                         '{} *')[0]
        return au_reg_utility_path, old_reg_utility

    @staticmethod
    def accum_auval_reg_utils(batch_accum, required_shells, waves_main_folder):
        if sys.platform == 'darwin':
            for shell in required_shells:
                if required_shells.get(shell) == {''}:
                    continue
                shell_version, shell_enum = shell.split(':')
                try:
                    au_reg_utility_path, old_reg_utility = AuUtilHelper.get_current_au_regutil_path(waves_main_folder,
                                                                                                    shell_version,
                                                                                                    shell_enum)
                    exe_name = ' '.join(
                        au_reg_utility_path.name.split(' ')[:-1]) if old_reg_utility else AU_REG_BASE_NAME
                except IndexError:
                    log.debug(f"cannot find au reg utility for {shell}")
                    continue

                if 'StudioRack' not in au_reg_utility_path.name:
                    plugins_folder = Path(waves_main_folder, f'Plug-Ins V{shell_version}')
                    new_path = Path(au_reg_utility_path, 'Contents', 'MacOS', exe_name)
                    cmd_params = (f"'{str(new_path)}' -s -f '{str(plugins_folder)}'")
                    if not old_reg_utility:
                        cmd_params = (f"'{str(new_path)}' -s")
                    batch_accum += ShellCommand(cmd_params, ignore_all_errors=True)
        return batch_accum


# main class - where the magic happens
class Cleaner:  # should there be inheritance?

    def __init__(self):
        self.script_path = os.path.abspath(__file__)
        self.script_folder = os.path.dirname(self.script_path)
        self.plugins_folders = Cleaner.get_possible_plugins_folders(Path(config_vars['WAVES_DIR']))
        self.plugins_folders_dict = self.spread_plugins_folder()
        self.waves_shell_paths = list(config_vars['WAVES_SHELL_DIRS'])
        self.waves_shells_dict = dict([i.split('::') for i in config_vars['WAVES_SHELL_DIRS_BY_TYPE']])
        self.artist_dll_paths = [_path for key, _path in self.plugins_folders_dict.items()]
        self.types_be_handled = ['wavesshell', 'artistdlls', 'waveslib']
        self.plugins_info_table = {}
        self.main_actions_table = {}  # all of the relevant actions per folder will be aggregated to this var

    @staticmethod
    def compare_version(version1, version2):
        versions1 = [int(v) for v in version1.split(".")]
        versions2 = [int(v) for v in version2.split(".")]
        for i in range(max(len(versions1), len(versions2))):
            v1 = versions1[i] if i < len(versions1) else 0
            v2 = versions2[i] if i < len(versions2) else 0
            if v1 > v2:
                return 1
            elif v1 < v2:
                return -1
        return 0

    @staticmethod
    def get_possible_plugins_folders(waves_main_folder):
        plugin_folders = {}
        all_plugins_dir = glob.glob(f'{waves_main_folder}/Plug-Ins V*')
        for folder in all_plugins_dir:
            path = Path(folder)
            group = re.search(r"\d+", path.name)
            if group:
                version = int(group.group())
                plugin_folders[version] = {'used': path,
                                           'unused': path.parent / f'Unused {path.name}'}

        return plugin_folders

    def update_actions_table(self, src_path, action, dst=''):
        if src_path not in self.main_actions_table:
            self.main_actions_table[src_path] = {}
        self.main_actions_table[src_path]['action'] = action
        self.main_actions_table[src_path]['dst'] = dst

    @staticmethod
    def validate_batch_output_name(main_out_file):
        main_out_file = os.fspath(main_out_file)
        if any(c in main_out_file for c in ("\x00", "\n", "\r")):
            raise ValueError(f"Unsafe __MAIN_OUT_FILE__ value: {main_out_file!r}")
        return main_out_file

    @staticmethod
    def resolve_batch_output_path(script_folder, main_out_file):
        main_out_file = Cleaner.validate_batch_output_name(main_out_file)
        out_path_candidate = Path(main_out_file)
        if out_path_candidate.is_absolute():
            out_file_realpath = out_path_candidate.resolve()
        else:
            # Relative output file names are restricted to the organizer script folder.
            if out_path_candidate.name != main_out_file:
                raise ValueError(f"Unsafe relative __MAIN_OUT_FILE__ path: {main_out_file}")
            out_file_realpath = Path(script_folder, out_path_candidate).resolve()
        if out_file_realpath.suffix.lower() != ".py":
            raise ValueError(f"Unsafe __MAIN_OUT_FILE__ suffix: {main_out_file}")
        return out_file_realpath

    @staticmethod
    def validate_command_path(path_to_validate, value_name):
        path_str = os.fspath(path_to_validate)
        if any(c in path_str for c in ("\x00", "\n", "\r")):
            raise ValueError(f"Unsafe characters in {value_name}: {path_str!r}")
        return path_str

    @staticmethod
    def add_folder_icon_attr_command(batch_accum, dst_folder, src_path):
        target_folder = Path(dst_folder, Path(src_path).name)
        Cleaner.validate_command_path(target_folder, "destination folder path")
        cur_os = str(config_vars['__CURRENT_OS__'])
        if cur_os == 'Mac':
            set_icon_tool = Path(Cleaner.validate_command_path(config_vars['SET_ICON_TOOL_PATH'], "SET_ICON_TOOL_PATH"))
            batch_accum += Subprocess(set_icon_tool, target_folder, "--force", ignore_all_errors=True)
        else:
            batch_accum += Subprocess("attrib", "+S", target_folder, ignore_all_errors=True)

    def run_main_proc(self, cofix=True, remove_leftover=True, execute=True):

        self.plugins_info_table = Cleaner.sort_plugins_by_guid_version(self.plugins_folders)
        folders_to_remove = []
        if cofix:
            self.update_coex_plugins_actions()
            log.info(f"checking req shells ")
            required_shells = Cleaner.find_required_shells(self.plugins_info_table)
            self.restore_required_shells(required_shells)
            folders_to_remove = self.get_leftover_folders_to_remove('wavesshell', req_shells=required_shells)
        # generate a table to conclude all

        if remove_leftover:
            # there is a dependency between those who are about to be moved to unused and it's relevant shells, etc..
            folders_to_remove.append(self.get_leftover_folders_to_remove('waveslib'))  # remove leftover operation
            folders_to_remove.append(self.get_leftover_folders_to_remove('artistdlls'))

        for folder in folders_to_remove:
            self.update_actions_table(folder, "REMOVE")

        Cleaner.pretty(self.main_actions_table)

        accum = Cleaner.accum_actions_table(self.main_actions_table)
        AuUtilHelper.accum_auval_reg_utils(accum, required_shells, Path(config_vars['WAVES_DIR']))
        self.create_and_exec_batch(accum, execute)

    @staticmethod
    def find_resoruces(folder_path, resource, search_format='*/{}'):
        """Return Path object for the relevant path according to the resource"""
        return [Path(file_path) for file_path in Path(folder_path).glob(search_format.format(resource))]

    @staticmethod
    def find_existing_path_by_expr(paths, expr):
        exists_folders = [Cleaner.find_resoruces(_path, expr, '{}*') for _path in paths]
        return list(itertools.chain.from_iterable(exists_folders))

    def spread_plugins_folder(self):
        global INCLUDE_UNUSED
        plugins_paths = {f"used{key}": _path for key, path in self.plugins_folders.items() for is_used, _path in
                         path.items()
                         if is_used == "used"}
        unused_plugins_paths = {f"unused{key}": _path for key, path in self.plugins_folders.items() for is_used, _path
                                in
                                path.items()
                                if is_used == "unused"}
        if INCLUDE_UNUSED:
            plugins_paths.update(unused_plugins_paths)

        return plugins_paths

    def get_waveslib_parent_path(self):  # think of changin the name
        """ return paths of all existing  waveslib in all existing plugins folder"""
        exists_waveslib = [Cleaner.find_resoruces(_path, 'WavesLib', '{}*') for k, _path in
                           self.plugins_folders_dict.items()]
        return list(itertools.chain.from_iterable(exists_waveslib))

    @staticmethod
    def filter_bundles_from_list(plugins_exists, product_to_filter=DEFAULT_PRODUCTS_TO_FILTER):
        bundles_to_filter = [p for p in plugins_exists if p['product_name'] == product_to_filter]
        for to_filter in bundles_to_filter:
            plugins_exists.remove(to_filter)

    @staticmethod
    def get_data_from_xml_by_tag_name(xmldoc, tag_name, tag_idx=0):
        return xmldoc.getElementsByTagName(tag_name)[tag_idx].firstChild.data

    @staticmethod
    def get_relevant_waveslib_index(xmldoc, tag_name, os_type="Mac"):
        tags_list = xmldoc.getElementsByTagName(tag_name)
        for idx, tag in enumerate(tags_list):
            if tag.attributes._attrs['OS'].firstChild.data == os_type:
                return idx

    @staticmethod
    def get_dynamic_plugins_name_idx_by_os():  # weird function I know
        # assuming a constant index suitable per each os
        cur_os = str(config_vars['__CURRENT_OS__'])
        if cur_os == 'Mac':
            idx = 1
        else:
            if '32' in cur_os:
                idx = 2
            else:
                idx = 4
        return idx

    # TODO: this function seems way to long, think of a way to shorten it
    @staticmethod
    def parse_plugin_info_xml(plugin_path):
        '''A function that parses the info xml of a plugin and stores the data in a dictionary for all plugins'''
        info_xml = str(Cleaner.find_resoruces(plugin_path, 'Info.xml')[0])
        try:
            info_xml_dict = utils.get_info_from_plugin(None, in_path=plugin_path)
            info_xml_dict['product_name'] = Path(info_xml_dict['path']).stem
            version = info_xml_dict['PluginExternalVersion']
            info_xml_dict['guid'] = info_xml_dict['LicenseGUID']
            del info_xml_dict['LicenseGUID']
            info_xml_dict['src_path'] = plugin_path
            info_xml_dict['version'] = int(version.split('.')[0])
            major_minor = version.split(".")[0] + "." + version.split(".")[1]
            info_xml_dict['wavesshell_rgx'] = f"{info_xml_dict['WaveShellsBaseName']}-.*{major_minor}"
            info_xml_dict['dst_path'] = ''  # for further use
            cur_os = str(config_vars['__CURRENT_OS__'])
            if cur_os == 'Mac':
                info_xml_dict['waveslib'] = info_xml_dict['DynamicPluginLibName'][1]
            else:
                info_xml_dict['waveslib'] = info_xml_dict['DynamicPluginLibName'].pop()
            info_xml_dict["waveslib_rgx"] = f"{info_xml_dict['waveslib'].split('/')[0]}.*"
            return info_xml_dict
        except Exception as e:
            log.info(f'Exception in parsing {info_xml} --- {e}')
            raise e

    @staticmethod
    def sort_plugins_by_guid_version(plugin_folders):
        """return a sorted list of dictionary, where each item has the relevant info extracted from the info.xml """
        plugins_list = []
        for p_folders in plugin_folders.values():
            for plugin_folder in p_folders.values():
                if not os.path.exists(plugin_folder):
                    continue
                for plugin_path in list(plugin_folder.glob('*.bundle')):
                    try:
                        plugin_info = Cleaner.parse_plugin_info_xml(plugin_path)
                    except IndexError:
                        log.info(f'cannot find Info.xml file in {plugin_path}')
                        continue
                    except Exception:
                        continue
                    plugins_list.append(plugin_info)
        plugins_sorted = sorted(plugins_list, key=lambda p: (p['guid'], p['version']), reverse=True)
        return plugins_sorted

    @staticmethod
    def find_required_shells(plugins_exists):
        required_shells = {}
        for p in plugins_exists:
            shell_key = f"{p['version']}:{p['WaveShellsBaseName']}"
            adding = ''
            if str(p['src_path']) != str(p['dst_path']) and str(p['dst_path']) != '' and 'Unused' not in str(
                    p['dst_path']):
                adding = p['product_name']
            elif str(p['src_path']) != str(p['dst_path']) and str(p['dst_path']) == '' and 'Unused' not in str(
                    p['src_path']):
                adding = p['product_name']
            elif str(p['src_path']) == str(p['dst_path']) and 'Unused' not in str(p['src_path']):
                adding = p['product_name']

            if required_shells.get(shell_key):
                required_shells[shell_key].add(adding)
            else:
                log.info(f" add to req shells {shell_key} {adding} ")
                required_shells[shell_key] = {adding}
        for k, v in required_shells.items():
            if len(v) > 10:
                used_by = 'more than 10 products'
            elif v == {''}:
                continue
            else:
                used_by = ', '.join(v)
        log.info("done req shells")
        return required_shells

    @staticmethod
    def get_folders_to_remove(folders, plugins_info_table, type_to_remove):
        to_be_left_out = []
        for info in plugins_info_table:
            searched_item = Path(info[type_to_remove])
            searched_item = searched_item.parts[0]
            for folder in folders:
                # TODO: might change this code - waveslib should have a unique condition
                if re.search(searched_item, folder.name) and folder not in to_be_left_out and ("unused" not in str(
                        info['dst_path']).lower() or type_to_remove == 'waveslib_rgx'):
                    to_be_left_out.append(folder)
        to_be_removed = [_folder for _folder in folders if _folder not in to_be_left_out]
        return to_be_removed

    @staticmethod
    def get_unused_shells(existing_shells, req_shells):
        to_be_removed = []
        for shell in existing_shells:
            try:
                shell_enum, shell_type, shell_version = re.split(r"(.*?)-(.*) (.*)\.", shell.stem)[1:4]
            except ValueError as exp:
                log.info(f'Found Wave Shell with name out of parsing rule - {shell}')
                continue
            log.info(f'shell_enum {shell_enum}, shell_type {shell_type}, shell_version {shell_version}')

            if SHELLS_TO_IGNORE.match(shell.stem):
                log.info(f'Skipping {shell}...')
                continue

            key = req_shells.get(f"{shell_version}:{shell_enum}", None)
            if key == {''} or key == None:
                to_be_removed.append(shell)
                log.info(f"Version {shell_version} - {shell_enum} is not used and will be removed from {shell}")
        return to_be_removed

    @staticmethod
    def get_shell_type(shell_full_name):
        shell_type = shell_full_name.split('-')[1].split(' ')[0]
        shell_type = re.match("(?:(?!_).)*", shell_type)[
            0]  # will match anything the comes until the '_' sign, used originially for wpapi_
        log.info(f"shell type {shell_type}")
        if 'x64' in shell_full_name:
            shell_type += 'x64'
        return shell_type

    def get_leftover_folders_to_remove(self, spec_type_to_remove=None, req_shells=None):
        """one of the two main functions, removing un referenced folders, type_to_remove should be one of four args:'all','wavesshell','artistdlls','waveslib' """
        to_be_removed = []
        if spec_type_to_remove:
            self.types_be_handled.clear()
            self.types_be_handled = [spec_type_to_remove]

        if 'waveslib' in self.types_be_handled:
            waveslib = self.get_waveslib_parent_path()
            to_be_removed.extend(Cleaner.get_folders_to_remove(waveslib, self.plugins_info_table, 'waveslib_rgx'))
        if 'wavesshell' in self.types_be_handled:
            existing_shells = Cleaner.find_existing_path_by_expr(self.waves_shell_paths, "WaveShell")
            to_be_removed.extend(
                Cleaner.get_unused_shells(existing_shells, req_shells))
        if 'artistdlls' in self.types_be_handled:
            artist_dlls = Cleaner.find_existing_path_by_expr(self.artist_dll_paths, "ArtistDlls")
            to_be_removed.extend(Cleaner.get_folders_to_remove(artist_dlls, self.plugins_info_table, 'ArtistDlls'))

        return to_be_removed

    def restore_required_shells(self, required_shells):
        """Accum required shells to system plugins folders if not exists"""
        log.info("""Accum required shells to system plugins folders if not exists""")
        for required_shell in required_shells:
            if required_shells.get(required_shell) == {''}:
                log.info(f"skipping req shell ")
                continue
            log.info("checking shell version and shell enum")
            shell_version, shell_enum = required_shell.split(':')
            log.info(f" version:{shell_version} enum {shell_enum}")
            for shell_path in Cleaner.find_resoruces(
                    os.path.join(Path(config_vars['WAVES_DIR']), f'WaveShells V{shell_version}'),
                    f'{shell_enum}-', '{}*'):
                shell_full_name = os.path.split(shell_path)[1]
                log.info(f"found shell full name {shell_full_name}")
                shell_type = Cleaner.get_shell_type(shell_full_name)

                dst_path = self.waves_shells_dict[shell_type]
                if not dst_path:
                    continue

                if not os.path.exists(dst_path) or os.path.exists(os.path.join(dst_path, shell_full_name)):
                    continue
                log.info(f"updating {dst_path}  ")
                self.update_actions_table(shell_path, "COPY", dst_path)

    def scan_plugins_for_coex(self, plugins_info_table):
        licenses = WleAux.get_licenses(
            plugins_info_table)  # fetch the latest version per each plugin - those should defintely can't be moved to unused
        plugins_to_used = []
        ret_val = []
        licensed_plugin_guids = []
        if not licenses:
            log.warn('No license Found')
        else:
            for guid, (latest_license_version, plugin_name) in licenses.items():
                # go over all found plugins in found license, check for dups
                coex_plugins = [p for p in plugins_info_table if p['guid'] == guid]
                in_unused = [p for p in plugins_info_table if p['guid'] == guid and 'Unused' in str(p['src_path'])]

                if len(coex_plugins) > 1:  # checking for dups
                    try:
                        p_match = [p for p in coex_plugins if p['version'] <= latest_license_version][0]
                    except IndexError:
                        print(
                            f"License for {plugin_name.strip()} in V{latest_license_version}. not coexistence in versions {', '.join(str(p['version']) for p in coex_plugins)}")
                        continue
                    coex_plugins.remove(p_match)
                    # is it already in the correct place?
                    for candi in coex_plugins:
                        if candi['src_path'].parent == self.plugins_folders[candi['version']]['used']:
                            if Cleaner.compare_version(candi['PluginExternalVersion'],
                                                       MIN_PLUGIN_VERSION_ALLOWED_TO_COEX) >= 0 and Cleaner.compare_version(
                                p_match['PluginExternalVersion'], MIN_PLUGIN_VERSION_ALLOWED_TO_COEX) >= 0:
                                log.info(
                                    f"{candi['product_name']} {candi['PluginExternalVersion']} will not be moved since it can coex in peace with newer versions")
                            else:
                                ret_val.append(candi)
                    log.info(
                        f"License for {p_match['product_name'].strip()} in V{p_match['version']} is coexistence with versions {', '.join(str(p['version']) for p in coex_plugins)}")
                    if p_match in in_unused:
                        ret_val.append(
                            p_match)  # should be moved only when returned to unused, this is the most recent version found
                elif len(in_unused) == 1 and coex_plugins == in_unused:
                    print(
                        f"Found non coexistence {in_unused[0]['product_name']} in {in_unused[0]['src_path'].parent.name}, return to Plugins V{in_unused[0]['version']} folder")
                    plugins_to_used.extend(in_unused)

                licensed_plugin_guids.append(guid)

        # Go over products with de-activated licenses, and ensure the latest version is available for demo
        deac_plugins_to_used, deac_plugins_to_unused = self.scan_deactivated_plugins_for_coex(plugins_info_table, licensed_plugin_guids)

        plugins_to_used.extend(deac_plugins_to_used)
        ret_val.extend(deac_plugins_to_unused)

        ret_val.extend(plugins_to_used)

        log.info("done scanning for cox plugins ")
        return ret_val

    def scan_deactivated_plugins_for_coex(self, plugins_info_table, licensed_plugin_guids):
        plugins_to_used = []
        plugins_to_unused = []

        deactivated = [p for p in plugins_info_table if p['guid'] not in licensed_plugin_guids]
        most_recent = []

        for plugin in deactivated:
            mr_match = [p for p in most_recent if plugin['product_name'] == p['product_name']]

            if len(mr_match) > 0:
                mr_match = mr_match[0]

                if Cleaner.compare_version(plugin['PluginExternalVersion'], mr_match['PluginExternalVersion']) > 0:
                    most_recent.remove(mr_match)
                    most_recent.append(plugin)
            else:
                most_recent.append(plugin)

        for plugin in most_recent:
            is_unused = plugin['src_path'].parent == self.plugins_folders[plugin['version']]['unused']
            other_versions = [str(p['version']) for p in deactivated if
                              plugin['product_name'] == p['product_name'] and plugin['version'] != p['version']]

            if is_unused and len(other_versions) > 0:
                log.info(
                    f"Deactivated plugin {plugin['product_name'].strip()} V{plugin['version']} is in coexistence with versions {', '.join(other_versions)}, will be in demo mode V{plugin['version']}")
                plugins_to_used.append(plugin)

                to_unused = [p for p in deactivated
                             if plugin['product_name'] == p['product_name']
                             and str(p['version']) in other_versions
                             and p['src_path'].parent == self.plugins_folders[p['version']]['used']]
                plugins_to_unused.extend(to_unused)

        return plugins_to_used, plugins_to_unused

    def create_and_exec_batch(self, batch_accum, execute=True):
        main_out_file = Cleaner.validate_batch_output_name(config_vars['__MAIN_OUT_FILE__'])
        out_file_realpath = Cleaner.resolve_batch_output_path(self.script_folder, main_out_file)

        generated_script = batch_accum.__repr__()
        with utils.utf8_open_for_write(out_file_realpath, 'w') as f:
            f.write(generated_script)
        try:
            os.chmod(out_file_realpath, 0o600)
        except OSError:
            # chmod can be unsupported/restricted in some environments.
            pass

        with utils.utf8_open_for_read(out_file_realpath, 'r') as rfd:
            py_text = rfd.read()
            if py_text != generated_script:
                raise RuntimeError(f"Batch script was unexpectedly modified before execution: {out_file_realpath}")
            py_compiled = compile(py_text, os.fspath(out_file_realpath), mode='exec', flags=0, dont_inherit=False,
                                  optimize=2)
            if execute:
                log.info(f"Instl will execute {main_out_file}")
                try:
                    execution_globals = {"__builtins__": __builtins__, "__name__": "__main__", "__file__": os.fspath(out_file_realpath)}
                    exec(py_compiled, execution_globals)
                except Exception as ex:
                    log.exception(ex)
                    raise

    @staticmethod
    def accum_actions_table(actions_table):
        batch_accum = PythonBatchCommandAccum()
        batch_accum.set_current_section('doit')
        for path, item in actions_table.items():
            action = item['action']
            if action == 'MOVE':
                batch_accum += MoveDirToDir(path, item['dst'], copy_owner=True)
                Cleaner.add_folder_icon_attr_command(batch_accum, item['dst'], path)

            elif action == 'COPY':
                if Path(path).is_dir():
                    batch_accum += CopyDirToDir(path, item['dst'], copy_owner=True)
                    Cleaner.add_folder_icon_attr_command(batch_accum, item['dst'], path)
                else:
                    batch_accum += CopyFileToFile(path, item['dst'] + "/" + Path(path).name, copy_owner=True)
            elif action == 'REMOVE':
                batch_accum += RmFileOrDir(path)
        return batch_accum

    def update_coex_plugins_actions(self):
        coex_plugins = self.scan_plugins_for_coex(self.plugins_info_table)

        for coex in coex_plugins:
            cur_path = coex['src_path']
            log.info(f''' scan coex {cur_path} ''')
            if coex['src_path'].parent == self.plugins_folders[coex['version']]['used']:
                coex['dst_path'] = self.plugins_folders[coex['version']]['unused']
            if coex['src_path'].parent == self.plugins_folders[coex['version']]['unused']:
                coex['dst_path'] = self.plugins_folders[coex['version']]['used']
            dst_path = coex["dst_path"]

            for p in self.plugins_info_table:
                if p['product_name'] == coex['product_name'] and p['version'] == coex['version']:
                    log.info(f'''product {p['product_name']} will be moved to {dst_path} ''')
                    p['dst_path'] = dst_path

            self.update_actions_table(cur_path, "MOVE", dst_path)

    @staticmethod
    def pretty(d, indent=0):
        print("{:<15} {:<15} ".format('Path', 'action'))
        for path, val in d.items():
            action = val['action']
            if 'dst' in val and val['dst']:
                action = f"{action} to {val['dst']}"
            print("{:<15}:: {:<15}".format(str(path), action))


cleaner_obj = Cleaner()
cleaner_obj.run_main_proc(cofix=True, remove_leftover=False, execute=True)  # for debug purposes

# since we 2 main functionality here, remove un ref folders and co existent, it will be splitted to 2 main functions
# we can get the instructions from an argument, something like: all,coex,leftover
# issue to consider, cofix get the coex plugins and move them to the unused folder, however it does so
# only "on paper" meaning, the is a dependant calculation between those two operations
