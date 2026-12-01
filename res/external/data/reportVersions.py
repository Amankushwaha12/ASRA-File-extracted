#!/usr/bin/env python3.12
# -*- coding: utf-8 -*-
import sys
import subprocess
import json
import re
import shlex
from datetime import datetime
from os import environ, remove
from pathlib import Path
import utils
from glob import glob
from aYaml import augmentedYaml
from configVar import config_vars
from pybatch import *
import xml.etree.ElementTree as ET
import requests


FAILED = "failed"
SUCCESS = "success"
PLUGIN = "dae7bc2a-a257-440f-8ca7-f5ce1d999329"
GUID_COLUMN = 1
INSTALLED_COLUMN = 3
LATEST_COLUMN = 4
TYPE_COLUMN = 5
IGNORE_GUIDS = set(["611c341d-39b7-43f1-a44d-5310bb283eeb"])


'''
Examples usage:

Without params - at least on param must be supplied to this script for example "run":
"/Applications/Waves Central.app/Contents/Resources/res/external/bin/instl.bundle/Contents/MacOS/instl" exec --config-file "/Applications/Waves Central.app/Contents/Resources/res/external/data/locations.yaml"  --in "/Applications/Waves Central.app/Contents/Resources/res/external/data/reportVersions.py" run

With other params no need to add "run" in this case
"/Applications/Waves Central.app/Contents/Resources/res/external/bin/instl.bundle/Contents/MacOS/instl" exec --config-file "/Applications/Waves Central.app/Contents/Resources/res/external/data/locations.yaml"  --in "/Applications/Waves Central.app/Contents/Resources/res/external/data/reportVersions.py" base_links_url "https://d2iorr2fqniidn.cloudfront.net" cookie_jar "d2iorr2fqniidn.cloudfront.net:CloudFront-Key-Pair-Id=APKAI3XDGLX25XNO6R5Q;CloudFront-Policy=eyJTdGF0ZW1lbnQiOiBbeyJSZXNvdXJjZSI6Imh0dHBzOi8vZDJpb3JyMmZxbmlpZG4uY2xvdWRmcm9udC5uZXQvKiIsIkNvbmRpdGlvbiI6eyJEYXRlTGVzc1RoYW4iOnsiQVdTOkVwb2NoVGltZSI6MTY4Njg2NDQ0OH0sIkRhdGVHcmVhdGVyVGhhbiI6eyJBV1M6RXBvY2hUaW1lIjoxNjg2ODI4MTQ4fX19XX0_;CloudFront-Signature=fVrZqGKvh5y5odFomwJ9FRZGVplaMbdC-M-qGtWKXm8thV-BkwAaVXLqpPFH55bDrXm-drhp1TN7D-484EqqUY0ryJF3sckYV6HMh3yVrck1f5ALQXEUW6ENPoKqDyw8V4DVCe6QLuKE9iqSW0iwhHqtDcjdfH6Z2rz001ioU5OM2qmBPumZ3N8VKaqEAOcUw3UhooHnhFEemYR-bEKfxJx7pdSFyJR9lqqF-~JFMTRSnxj9WW9i9p4Kj~VE8wED3JKYcKY5zd1cTpkL-Ll9pqXkN2rLHFUzOS~8mUIxMxmWfzKZQ-NKBYnKG7raEeG9lLL1DkyJYQcGFHcIRc5tPg__" versions 13,14 verbose true
'''


class MissingRequiredArguments(BaseException):
    pass


# reads filename as json
def read_json(filename):
    with utils.utf8_open_for_read(filename, 'r') as f:
        return json.load(f)

# reads file name as string
def read_string(filename):
    with utils.utf8_open_for_read(filename, 'r') as f:
        return f.read()

# replaces all ${xxx} with values
# so for string "Hello from ${APP} this is a ${ENV}" we expect a json with 2 props
# { "APP": "MyApp!", "ENV": "Test"}
# and the string will be changed to "Hello from MyApp! this is a Test"
def replace_macros(s, macro_dict):
    for key, value in macro_dict.items():
        replaced_key = "$" + "{" + key + "}"
        s = s.replace(replaced_key, str(value))

    return s

# get script arguments from the argv
def parse_arguments():
    argument_list = sys.argv[1:]
    args_dict = {"versions": [], "base_links_url": "", "cookie_jar": "", "cleanup": "true", "verbose": "false" }
    mandatory_args = ("base_links_url", "cookie_jar")

    for option_to_look in args_dict.keys():
        if option_to_look in argument_list:
            value = argument_list[argument_list.index(option_to_look) + 1]
            if option_to_look == "versions":
                value = value.split(",")
            args_dict[option_to_look] = value

    missing_args = ", ".join([m for m in mandatory_args if not args_dict[m]])

    # no cookie_jar/base_links_url provided, and could not generate it
    if missing_args and not add_params(args_dict):
        print("Missing required arguments: ", missing_args)
        print_usage()
        sys.exit(1)

    return args_dict


# check if there are any required versions, otherwise no reason to run
def validate_versions(parsed_args):
    valid = False
    if len(parsed_args["versions"]) > 0:
        valid = True
    else:
        parsed_args["versions"] = get_versions()

        valid = False if len(parsed_args["versions"]) == 0 else True

    return valid


# creates a report-version input file (Yaml)
def create_report_version_yaml(yaml_file_name, template_file, replacements):
    with utils.utf8_open_for_read(template_file, "r") as readStream:
            generated_yaml = replace_macros(readStream.read(), replacements)
            with utils.utf8_open_for_write(yaml_file_name, "w") as writeStream:
                writeStream.write(generated_yaml)

# returns os' name "mac" for macOS
def get_os_name():
    return str(config_vars.get("__CURRENT_OS__")).lower()


#  prepare report_version commands to be execute
#     Create yaml files
#     Join all the commands and returns them in a single structure
#  Eg:
#  [{ version: 12, input: "yaml file name", output: "json file name", status: "pending", command: "command to be executed"},
#   { version: 13, input: "yaml file name", output: "json file name", status: "pending", command: "command to be executed"}]
def prepare_report_versions_commands(parsed_args):
    result = []
    action_id = datetime.now().strftime('%Y%m%d%H%M%S')
    data_dir = get_data_dir()
    template_file = Path(data_dir, "reportVersions.tmplt.yaml")
    logs_dir = str(Path(config_vars.get("OPEN_LOG_FILES")).parent.parent)
    instl_launcher = str(config_vars.get("__INSTL_LAUNCH_COMMAND__"))
    user_name = get_user_name()
    home_dir = str(config_vars.get("__USER_HOME_DIR__"))

    for version in parsed_args["versions"]:
        yaml_file_name = str(Path(logs_dir, "scan", f"report-versions-{version}_{action_id}.yaml"))
        json_file_name = re.sub("yaml$", "json", yaml_file_name)

        replacements = {
            "HOME_DIR": home_dir,
            "DATA_DIR": data_dir,
            "REPO": version,
            "BASE_LINKS_URL": parsed_args["base_links_url"],
            "ACTION_ID": action_id,
            "USER_NAME": user_name,
            "COOKIE_JAR": parsed_args["cookie_jar"]
        }

        create_report_version_yaml(yaml_file_name, template_file, replacements)

        result.append({
            "version": version,
            "input": yaml_file_name,
            "output": json_file_name,
            "status": "pending",
            "command": f'{instl_launcher} report-versions --in "{yaml_file_name}" --out "{json_file_name}"'
        })

    return result

# returns the path to this script, with a caveat that at least on argument is supplied
def get_data_dir():
    return str(Path(sys.argv[0]).parent)


# executes the commands parrelel - add the results to the same commands collection
def run_in_parallel(commands):
    for command in commands:
        cmd = command["command"]
        if isinstance(cmd, str):
            cmd = shlex.split(cmd)
        process = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        command["process"] = process

    for command in commands:
        process = command["process"]

        output, stderr = process.communicate()
        command["stdout"] = output.decode()
        command["stderr"] = stderr.decode()
        command["exitCode"] = process.returncode
        command["status"] = FAILED if command["exitCode"] != 0 else SUCCESS

        if command["status"] == FAILED:
            if "HTTP Error 403: Forbidden" in str(command["stdout"]):
                command["stderr"] = "Invalid access keys"
            print_verbose(command["stderr"])

        del command["process"]


def get_user_name():
    return environ.get('USER')


# delete file if exist, ignore errors
def safe_remove(file_name):
    try:
        p = Path(file_name)

        if p.exists():
            remove(file_name)
    except Exception as ex:
        print_verbose(f"Failed to remove {file_name} {str(ex)}")

# remove the files created in this process
def cleanup(commands):
    for command in commands:
        safe_remove(command["input"])
        safe_remove(command["output"])

#  for each command check if it has plugin update
def get_summary_per_repository(commands):
    result = []
    for command in commands:
        if command["status"] == FAILED:
            has_plugin_update = False
        else:
            command["report_versions"] = read_json(command["output"])

            has_plugin_update = False
            for reported_version in command["report_versions"]:
                # for each reported version, if it's a plugin and is installed... ("_" indicated it's not installed)
                if reported_version[TYPE_COLUMN] == PLUGIN and reported_version[INSTALLED_COLUMN] != "_":
                    # ...check the installed version against the latest version
                    if reported_version[LATEST_COLUMN] != reported_version[INSTALLED_COLUMN]:
                        # if a specific plugin needs update, no need to check the other plugins
                        has_plugin_update = True
                        break

        result.append({ "version": command["version"], "has_plugin_update": has_plugin_update, "status": command["status"], "new_plugin": False, "new_major_version": False})
    return result


# returns the known installed repositories (check which "VXX/require.yaml")
def get_versions():
    unique = set()

    all_plugins_dir = glob.glob(f'{str(config_vars.get("WAVES_PROGRAMDATA_DIR"))}/Central/V*/require.yaml')
    for folder in all_plugins_dir:
        match = re.search(r"Central[\\/]V(\d+)", folder)
        if match is not None and len(match.groups()) > 0:
                unique.add(match.group(1))

    result = list(unique)
    result.sort()

    return result


# returns true if any wle file is SBS
def has_sbs_in_files(wle_files):
    for file in wle_files:
        content = read_string(file)
        match = re.search(r"(IsSBS|IsSBSHighestTier)>True", content)
        if match is not None:
            return True
    return False


# from bundle xml element get list of all guids
def bundle_element_to_list_of_guids(bundle_element):
    if bundle_element is None:
        return []

    return [lg.text.lower() for lg in bundle_element.findall(".//LicenseGUID") if lg.text.lower() not in IGNORE_GUIDS]


def get_wle_files():
    # first read all the files
    wle_commands = [ { "command": f'"{get_wle_path()}" files'}]

    run_in_parallel(wle_commands)

    return [file for file in wle_commands[0]["stdout"].split("\n") if len(file) > 2]


# get the wle executable file name
def get_wle_path():
    return Path(config_vars.get('WLE_EXEC_PATH'))


# sync wle files
def sync_wle():
    run_in_parallel([{ "command": f'"{get_wle_path()}" sync'}])


# get the highest license version and it's expected list of guids
def get_highest_license_version_and_guids(max_known_binary_version, wle_files):
    result = { "version": 0, "guids": [] }

    for file in wle_files:
        sbs_licenses = search_in_xml_file(file, "IsSBSHighestTier|IsSBS", "True")

        for sbs_license in sbs_licenses:
            bv = sbs_license.find("BundleVersion")

            if bv is not None:
                matches = re.search(r"^\d+", bv.text)

                if matches is not None and matches.group(0):
                    ver = int(matches.group(0))

                    # a new major found - no need to continue
                    if max_known_binary_version < ver:
                        result["version"] = ver

                        return result

                    # replcae the current high tier element
                    if result["version"] < ver:
                        result["version"] = ver
                        result["guids"] = bundle_element_to_list_of_guids(sbs_license)

    return result



# Check if there are bundle updates or new major is available
def check_bundle_update(summary_per_repository, report_version_commands):
    wle_files = get_wle_files()

    if len(wle_files) == 0:
        print_verbose("No license files...")
        return

    has_sbs = has_sbs_in_files(wle_files)

    if not has_sbs:
        print_verbose("No subscription licenses...")

        return

    sync_wle()

    max_known_binary_version = int(max(summary_per_repository, key=lambda o: o["version"])["version"] or "0")

    highest_license_version_and_guids = get_highest_license_version_and_guids(max_known_binary_version, wle_files)

    # a new major is available, no need for farther checks
    if highest_license_version_and_guids["version"] < max_known_binary_version:
        summary_per_repository.append({ "version": str(highest_license_version_and_guids["version"]), "has_plugin_update": False, "status": SUCCESS, "new_major_version": True})

    elif highest_license_version_and_guids["version"] > 0:
        check_missing_plugins(summary_per_repository, highest_license_version_and_guids, report_version_commands)


# for version, check_missing_plugins
def check_missing_plugins(summary_per_repository, highest_license_version_and_guids, report_version_commands):
    highers_license_version_string = str(highest_license_version_and_guids["version"])
    matching_repo = next(iter([rv for rv in report_version_commands if rv["version"] == highers_license_version_string]), None)
    summary_item = next(iter([su for su in summary_per_repository if su["version"] == highers_license_version_string]), None)

    if summary_item is None:
        # new summary item
        summary_item =  { "version": str(highest_license_version_and_guids["version"]), "has_plugin_update": False, "status": SUCCESS, "new_major_version": False, "new_plugin": False }
        summary_per_repository.append(summary_item)

    if matching_repo is None:
        # all guids are missing - this should have been caught by new major version but in anycase we add it here again incase report versions failed
        print_verbose(f"{highers_license_version_string} is not installed at all, expected to be installed.")
        summary_item["new_major_version"] = True

    elif matching_repo["status"] == FAILED:
        #can't check new plugins if the report version already failed
        summary_item["new_plugin"] = False
    else:
        all_installed_guids = set(binary[GUID_COLUMN].lower() for binary in matching_repo["report_versions"][1:] if binary[INSTALLED_COLUMN] != "_" and binary[GUID_COLUMN] != "_")
        if any(eg for eg in highest_license_version_and_guids["guids"] if eg not in all_installed_guids):
            # [print_verbose(eg) for eg in highest_license_version_and_guids["guids"] if eg not in all_installed_guids]
            print_verbose(f"{highers_license_version_string} missing an expected guid.")
            summary_item["new_plugin"] = True


# return true if verbose mode
def is_verbose():
    return parsed_args["verbose"] == "true"


# prints json formatted
def print_json(obj):
     print(json.dumps(obj, indent=4))


# debug info function
def print_config_vars():
    [print ("\t", str(key), ":", config_vars.get(key)) for key in config_vars.keys()]


# prints if verbose mode is on
def print_verbose(str):
    if is_verbose():
        print(str)


# read wle file as string and ignore the signature (for the sake of parsing a valid xml)
def read_without_signature(file_path):
    license_file_element_close = "</LicenseFile>"
    result = read_string(file_path)
    last_index = result.rfind(license_file_element_close)

    if (last_index > 0):
        result = result[0:last_index + len(license_file_element_close)]

    return result


#  Search a tag pattern (regex) with value in xml
def search_in_xml_file(file_path, child_tag_pattern, child_value):
    content = read_without_signature(file_path)
    root = ET.fromstring(content)
    pattern = re.compile(child_tag_pattern)
    result = []

    for element in root.iter():
        if any(pattern.match(child.tag) and child.text == child_value for child in element):
            result.append(element)

    return result


# updates the summary data structure with the values from the different repositories
def update_summary(summary, summary_per_repository):
    summary["status"] = SUCCESS
    for s in summary_per_repository:
        for key in ("new_plugin", "has_plugin_update", "new_major_version"):
            summary[key] =  summary[key] or s[key]

        if s["status"] == FAILED:
            summary["status"] = FAILED


# gets the end point
def get_ep():
    ret_val = "https://register.waves.com"

    try:
        p = Path(str(config_vars.get("WAVES_PREFERENCES_DIR")), "wls.config")
        if p.exists():
            root = ET.fromstring(read_string(p))
            att = root.find(".//DLURLPrefix")
            if att is not None:
                ret_val = att.text

    except Exception as ex:
        print_verbose("Failed to get ep " + str(ex))

    return ret_val.rstrip("/") + "/"


# add base_links_url/cookie_jar to the args_dict
def add_params(args_dict):
    ret_val = False
    try:
        ep = get_ep()
        ep += "CentralService/Products/AccessParams"
        response = requests.get(ep)
        # Check the response status code
        if response.status_code == 200:
            # Successful request
            data = response.json()
            if data["IsSuccess"]:
                root = data["oResult"]
                kpi = root["KeyPairID"]
                p = root["Policy"]
                s = root["Signature"]
                args_dict["base_links_url"] = "https://" + root["ResourceRootUrl"]
                args_dict["cookie_jar"] = f'{root["ResourceRootUrl"]}:{kpi["Key"]}={kpi["Value"]};{p["Key"]}={p["Value"]};{s["Key"]}={s["Value"]}'
                ret_val = True
        else:
            print("Unable to retrieve params " + str(response.status_code))

    except Exception as ex:
        print("Failed to retrieve params")

    return ret_val


def print_usage():
    print('''
Description: Run report versions command
Usage examples:
1) Run on all known versions, must supply at least one argument for the script "run" in this example
instl exec --config "path/to/locations.yaml" --in "path/to/script.py" run
2) Customized execution, no need to provide the "run" argument
instl exec --config "path/to/locations.yaml" --in "path/to/script.py" base_links_url "BASE_LINKS_URL" cookie_jar "COOKIE_JAR" versions "VERSIONS" cleanup "CLEANUP" verbose "VERBOSE"
    "BASE_LINKS_URL": string - if not supplied, will create it
    "COOKIE_JAR": string - if not supplied, will create it
    "VERSIONS": Comma delimited repositories 12,13,14 - Default is what installed
    "CLEANUP": if true will delete the files after the process is done - Default true
    "VERBOSE": if true will show the actual results of the report_versions rather than a summary - Default false
''')


try:
    # print_config_vars() # debugging
    summary = { "has_plugin_update": False, "new_plugin": False, "new_major_version": False }
    summary_per_repository = []

    # setting the global vars
    parsed_args = parse_arguments()

    print_verbose("1. Detect versions")

    if not validate_versions(parsed_args):
       print_verbose("No versions found")

    else:
        print_verbose("2. Prepare report-version commands")

        # done setting globals
        commands = prepare_report_versions_commands(parsed_args)

        print_verbose("3. Execute report-version commands")

        run_in_parallel(commands)

        # print result / summary
        if is_verbose():
            print_json(commands)

        print_verbose("4. Prepare report-version summary")

        summary_per_repository = get_summary_per_repository(commands)

        print_verbose("5. Cleanup report-version")

        if (parsed_args["cleanup"] == "true"):
            cleanup(commands)

        # if there are no binary updates - check wle
        if not any(s for s in summary_per_repository if s["has_plugin_update"]):
            print_verbose("6. Check bundle update")
            check_bundle_update(summary_per_repository, commands)

    if is_verbose() and len(summary_per_repository) > 0:
        print_verbose("*. Summary by repositories")
        print_json(summary_per_repository)

    update_summary(summary, summary_per_repository)

    print_verbose("---")
    print_json(summary)
    print_verbose("...")

except Exception as ex:
    print("Exception while running command", ex)
    print_usage()
