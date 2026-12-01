#!/usr/bin/env python3.12
# -*- coding: utf-8 -*-
import datetime
import os.path
import random
import sys
import time
from glob import glob
import utils
from pybatch import *
import subprocess
import shlex
from aYaml import augmentedYaml
from configVar import config_vars
import sys
import json
import platform
from enum import Enum


class ElevatedAction:
    def __init__(self, password):
        self.password = password

    def helper(self):
        return f'\"/Applications/Waves Central.app/Contents/Resources/res/external/bin/InstlHelperApplication.app/Contents/MacOS/InstlHelperApplication\" --path '

    def sudo(self):
        return "sudo -S"

    def none(self):
        return ''


def read_json(filename):
    with utils.utf8_open_for_read(filename, 'r') as f:
        return json.load(f)


def replace_macros(s, macro_dict):
    for key, value in macro_dict.items():
        replaced_key = "$" + "{" + key + "}"
        s = s.replace(replaced_key, str(value))
    return s


def parse_arguments():
    argument_list = sys.argv[1:]
    args_dict = {'path': '', 'password': '', 'instruments_dir': ''}

    for option_to_look in args_dict.keys():
        if option_to_look in argument_list:
            args_dict[option_to_look] = argument_list[argument_list.index(option_to_look) + 1]

    return args_dict


def get_guids_per_repo(products):
    guids_dict = {}
    for product in products:
        repo = product['repositoryKey']
        if repo not in guids_dict:
            guids_dict[repo] = []
        for guid in product['guids']:
            if guid not in guids_dict[repo]:
                guids_dict[repo].append(guid)
    return guids_dict


def generate_yaml_per_repo(path) -> list:
    yaml_files = []
    obj = read_json(path)
    products = obj[f'{os_name}Products']
    repos_guids = get_guids_per_repo(products)
    offline_logs_folder = os.path.join(logs_dir, "offline")
    for repo in repos_guids:
        yaml_file_name = os.path.join(offline_logs_folder, f"offline_cmd_{repo}_{action_id}.yaml")
        post_script_file = os.path.join(offline_logs_folder, f"post_script_{repo}_{action_id}.sh") if os_name == "mac" else ""
        if post_script_file:
            post_script_files.append(post_script_file)

        replacements = {"HOME_DIR": str(config_vars.get("__USER_HOME_DIR__"))
            , "REPO": str(products[0]['version']), "DATA_DIR": data_dir, "REPO": repo,
                        "CACHE_DIR": os.path.join(str(Path(path).parent), "Data"),
                        "GUIDS": "- " + "\n  - ".join(repos_guids[repo]),
                        'ACTION_ID': action_id, 'USER_NAME': os.environ.get('USERNAME'),
                        "OS_NAME": str(config_vars.get("__CURRENT_OS__")),
                        "INSTRUMENTS_DATA": args_parsed['instruments_dir'],
                        "DATA_DIR": data_dir, "POST_SCRIPT_FILE": post_script_file}

        with utils.utf8_open_for_read(template_file, "r") as readStream:
            generated_yaml = replace_macros(readStream.read(), replacements)
            with utils.utf8_open_for_write(yaml_file_name, "w") as writeStream:
                writeStream.write(generated_yaml)
        yaml_files.append(yaml_file_name)

    return yaml_files


def run_process(cmds):
    out = ''
    for cmd in cmds:
        print(f"running command {cmd}")
        cmd_list = shlex.split(cmd) if isinstance(cmd, str) else cmd
        needs_sudo_password = len(cmd_list) > 0 and cmd_list[0] == "sudo" and "-S" in cmd_list
        proc = subprocess.Popen(
            cmd_list,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            stdin=subprocess.PIPE if needs_sudo_password else None
        )
        sudo_password = f"{args_parsed['password']}\n".encode("utf-8") if needs_sudo_password else None
        out, err = proc.communicate(input=sudo_password)
        time.sleep(1)

        if (err):
            print(err)
    if out:
        return str(out)


def get_assumed_working_dir(is_dev):
    if is_dev:
        if os_name == 'mac':
            return '/Volumes/p4client/ProAudio/dev_central/ProAudio/XPlatform/CopyProtect/wls/Central/buildResources/data'
        else:
            return f"E:\p4client\ProAudio\dev_central\ProAudio\XPlatform\CopyProtect\wls\Central\\buildResources\data"
    else:
        if os_name == 'mac':
            return f"/Applications/Waves Central.app/Contents/Resources/res/external/data"
        else:
            return f"C:\Program Files\Waves Central\\resources\\res\external\data"


def validate_current_dir(is_dev):
    assumed_dir = get_assumed_working_dir(is_dev)
    current_dir = str(Path(sys.argv[0]).parent)
    if current_dir != assumed_dir:
        os.chdir(assumed_dir)
        return assumed_dir

    return current_dir


def run_offline_installation():
    sudo_pre = ''
    command_list = []
    if platform.mac_ver()[0] < '10.15' and os_name == 'mac':
        sudo_pre = "sudo -S"

    for input_yaml in input_yaml_files:
        file_basename = os.path.join(logs_dir, 'offline', Path(input_yaml).name.replace(".yaml", ""))
        command_list.append(
            f"{sudo_pre}  {instl_launcher}  copy --in \"{input_yaml}\" --out \"{file_basename}.py\" --log \"{file_basename}.log\" --run")

    run_process(command_list)


def run_version_organizer():
    org_logs_dir = os.path.join(logs_dir, 'versionManager')
    org_script_file = os.path.join(data_dir, 'organizer.py')
    org_run_file = os.path.join(org_logs_dir, f'organizer{action_id}.py')
    org_log_file = os.path.join(org_logs_dir, f'organizer{action_id}.log')
    version_org_command = f"{instl_launcher} exec --config-file \"{os.path.join(data_dir, 'locations.yaml')}\" --in \"{org_script_file}\" --out \"{org_run_file}\" --log \"{org_log_file}\" "
    run_process([version_org_command])



def run_post_script_if_needed():
    post_scripts_cmds = []
    for post_script_file in post_script_files:
        if os.path.isfile(post_script_file):  # i think only the second one is relevant
            post_scripts_cmds.append(f"{elevated_action_prefix} \"{post_script_file}\" ")
    run_process(post_scripts_cmds)


def install_helper():
    installation_command = f"sudo -S \"{helper_app_path}\""
    res = run_process([installation_command])


def install_helper_if_needed():
    if os_name != 'mac' or platform.mac_ver()[0] < '10.15':
        return

    res = run_process(['launchctl print-disabled system'])
    regexp = re.compile(r'"com.waves.central.InstlHelper" => true')
    is_disabled = regexp.search(res)

    if not os.path.exists('/Library/LaunchDaemons/com.waves.central.InstlHelper.plist') or is_disabled:
        install_helper()


def run_permission_fixer():

    permissions_logs_dir = os.path.join(logs_dir, 'permissionFixer')
    prefix_yaml_file = os.path.join(data_dir, 'prefix.yaml')
    permission_yaml_file = os.path.join(permissions_logs_dir, f'permission_{action_id}.yaml')
    with utils.utf8_open_for_write(permission_yaml_file,'w') as new_yaml_file:
        new_yaml_file.write(f"---\n!define\n"
                            f"ACTING_UID: {str(config_vars.get('ACTING_UID'))}\n"
                            f"ACTING_GID: {str(config_vars.get('ACTING_GID'))}\n"
                            f"__include__:\n"
                            f"  - {prefix_yaml_file}" )
    permission_run_file = os.path.join(permissions_logs_dir, f'doit-output-{action_id}.py')
    permission_log_file = os.path.join(permissions_logs_dir, f'doit-output-{action_id}.log')
    irl_file_path = os.path.join(permissions_logs_dir,f'permission_{action_id}.irl')
    command = f'{instl_launcher} doit --in \"{permission_yaml_file}\" --out \"{permission_run_file}\" --log \"{permission_log_file}\" --run'
    if os_name == 'mac':
        with utils.utf8_open_for_write(irl_file_path, 'w') as irl_file:
            irl_file.write(command)
        run_process([f'{elevated_action_prefix} \"{irl_file_path}\" '])
    else:
        run_process([command])


def get_elevated_prefix():
    aux_class = ElevatedAction(args_parsed['password'])
    if platform.mac_ver()[0] < '10.15' and os_name == 'mac':
        elevated_action_prefix = aux_class.sudo()
    elif os_name != 'mac':
        elevated_action_prefix = aux_class.none()
    else:
        elevated_action_prefix = aux_class.helper()

    return elevated_action_prefix

def print_usage():
    print(''' Usage: instl exec --in  "PATH_TO_THIS_SCRIPT" path "PATH_TO_OFFLINE_INSTALLER" password "YOUR_SUDO_PASSWORD"
                instruments_dir "INSTRUMENT_DIR_PATH"(optional) this script will install without activation the products
                based on the offline installer you have created in Central app
    ''')


# setting the global vars
try:
    args_parsed = parse_arguments()
    os_name = str(config_vars.get("__CURRENT_OS__")).lower()
    action_id = datetime.datetime.now().strftime('%Y%m%d%H%M%S')

    data_dir = validate_current_dir(False)

    instl_launcher = str(config_vars.get("__INSTL_LAUNCH_COMMAND__"))
    template_file = os.path.join(str(Path(sys.argv[0]).parent), 'offline.tmplt.yaml')
    logs_dir = str(Path(config_vars.get("OPEN_LOG_FILES")).parent.parent)

    # done setting globals
    helper_app_path = '/Applications/Waves Central.app/Contents/Resources/res/external/bin/InstlHelperApplication.app/Contents/MacOS/InstlHelperApplication'
    install_helper_if_needed()
    elevated_action_prefix = get_elevated_prefix()
    run_permission_fixer()
    post_script_files = []

    input_yaml_files = generate_yaml_per_repo(args_parsed['path'])

    run_offline_installation()
    run_post_script_if_needed()
    run_version_organizer()

except Exception as ex:
    print("exception while running command ", ex)
    print_usage()
