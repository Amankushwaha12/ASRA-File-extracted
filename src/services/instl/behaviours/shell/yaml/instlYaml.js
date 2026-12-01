"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstlYaml = exports.PROPERTY_PRIORITIES = exports.CURL_VERSION_THAT_SUPPORTS_PARALLEL = exports.PYTHON_LOG_LEVELS = exports.NO_ACTING_GID = exports.NO_ACTING_UID = exports.INSTL_PARALLEL_METHOD = exports.SLOW_NETWORK_DOWNLOAD_PROCESSES = exports.INSTL_YES_NO = exports.MAC_ARCHITECTURES = exports.MACINTEL = exports.MACARM = exports.MAC64 = exports.MAC32 = exports.MAC = exports.WINDOWS_ARCHITECTURES = exports.WINDOWS64 = exports.WINDOWS32 = exports.WINDOWS = exports.REPO_MAJOR_VERSION = exports.WAVES_CENTRAL_EXTERNAL_DATA = exports.PYTHON_BATCH_LOG_LEVEL = exports.CENTRAL_VERSION = exports.CHECK_WAVES_INSTRUMENT_DATA_DIR = exports.POST_INSTALL_SCRIPT_FILE = exports.ACTION_ID = exports.PARALLEL_DOWNLOAD_METHOD = exports.PARALLEL_SYNC = exports.ACTING_SHELL = exports.ACTING_HOME_DIR = exports.ACTING_USERNAME = exports.ACTING_GID = exports.ACTING_UID = exports.CREATE_APP_SHORTCUTS = exports.WAVES_INSTRUMENT_DATA_DIR = exports.CUSTOM_HEADERS = exports.COOKIE_JAR = exports.REPO_REV_EXT = exports.BASE_LINKS_URL = exports.DOWNLOAD_TOOL_PATH = exports.SET_ICON_TOOL_PATH = exports.WLE_EXEC_PATH = exports.ECHO_LOG_FILE_TARGET = exports.ECHO_LOG_FILE = exports.TARGET_OS_NAMES = exports.TARGET_OS = exports.USER_CACHE_DIR = exports.WAVES_CENTRAL_INSTALL_DIR = exports.MAIN_INSTALL_TARGETS = exports.INCLUDE = void 0;
const osService_1 = require("../../../../os/osService");
const logger_1 = require("../../../../log/logger");
const promiseFactory_1 = require("../../../../async/promiseFactory");
const types_1 = require("../../../../os/types");
const userSettings_1 = require("../../../../configuration/user/userSettings");
const yaml_1 = require("../../../../yaml/yaml");
const appInformationService_1 = require("../../../../appInformation/appInformationService");
const common_1 = require("../../../../version/common");
const types_2 = require("../../../../log/types");
const shellProcess_1 = require("../../../../externalProcess/shellProcess");
exports.INCLUDE = "__include__";
exports.MAIN_INSTALL_TARGETS = "MAIN_INSTALL_TARGETS";
exports.WAVES_CENTRAL_INSTALL_DIR = "WAVES_CENTRAL_INSTALL_DIR";
exports.USER_CACHE_DIR = "USER_CACHE_DIR";
exports.TARGET_OS = "TARGET_OS";
exports.TARGET_OS_NAMES = "TARGET_OS_NAMES";
exports.ECHO_LOG_FILE = "ECHO_LOG_FILE";
exports.ECHO_LOG_FILE_TARGET = "$(__MAIN_OUT_FILE__).echo.log";
exports.WLE_EXEC_PATH = "WLE_EXEC_PATH";
exports.SET_ICON_TOOL_PATH = "SET_ICON_TOOL_PATH";
exports.DOWNLOAD_TOOL_PATH = "DOWNLOAD_TOOL_PATH";
exports.BASE_LINKS_URL = "BASE_LINKS_URL";
exports.REPO_REV_EXT = "REPO_REV_EXT";
exports.COOKIE_JAR = "COOKIE_JAR";
exports.CUSTOM_HEADERS = "CUSTOM_HEADERS";
exports.WAVES_INSTRUMENT_DATA_DIR = "WAVES_INSTRUMENT_DATA_DIR";
exports.CREATE_APP_SHORTCUTS = "CREATE_APP_SHORTCUTS";
exports.ACTING_UID = "ACTING_UID";
exports.ACTING_GID = "ACTING_GID";
exports.ACTING_USERNAME = "ACTING_UNAME";
exports.ACTING_HOME_DIR = "ACTING_HOME_DIR";
exports.ACTING_SHELL = "ACTING_SHELL";
exports.PARALLEL_SYNC = "PARALLEL_SYNC";
exports.PARALLEL_DOWNLOAD_METHOD = "PARALLEL_DOWNLOAD_METHOD";
exports.ACTION_ID = "ACTION_ID";
exports.POST_INSTALL_SCRIPT_FILE = "POST_INSTALL_SCRIPT_FILE";
exports.CHECK_WAVES_INSTRUMENT_DATA_DIR = "CHECK_WAVES_INSTRUMENT_DATA_DIR";
exports.CENTRAL_VERSION = "CENTRAL_VERSION";
exports.PYTHON_BATCH_LOG_LEVEL = "PYTHON_BATCH_LOG_LEVEL";
exports.WAVES_CENTRAL_EXTERNAL_DATA = "WAVES_CENTRAL_EXTERNAL_DATA";
exports.REPO_MAJOR_VERSION = "REPO_MAJOR_VERSION";
exports.WINDOWS = "Win";
exports.WINDOWS32 = "Win32";
exports.WINDOWS64 = "Win64";
exports.WINDOWS_ARCHITECTURES = [exports.WINDOWS, exports.WINDOWS32, exports.WINDOWS64];
exports.MAC = "Mac";
exports.MAC32 = "Mac32";
exports.MAC64 = "Mac64";
exports.MACARM = "MacArm";
exports.MACINTEL = "MacIntel";
exports.MAC_ARCHITECTURES = [exports.MAC, exports.MAC32, exports.MAC64, exports.MACARM, exports.MACINTEL];
exports.INSTL_YES_NO = { YES: "yes", NO: "no" };
exports.SLOW_NETWORK_DOWNLOAD_PROCESSES = 4;
exports.INSTL_PARALLEL_METHOD = { INTERNAL: "internal", EXTERNAL: "external" };
exports.NO_ACTING_UID = -1;
exports.NO_ACTING_GID = -1;
exports.PYTHON_LOG_LEVELS = {
    [types_2.eLogCategory.verbose]: 10,
    [types_2.eLogCategory.info]: 20,
    [types_2.eLogCategory.warning]: 30,
    [types_2.eLogCategory.error]: 40,
    [types_2.eLogCategory.critical]: 50
};
exports.CURL_VERSION_THAT_SUPPORTS_PARALLEL = "7.6.6";
exports.PROPERTY_PRIORITIES = [
    exports.ACTION_ID,
    exports.ACTING_UID,
    exports.ACTING_GID,
    exports.ACTING_USERNAME,
    exports.ACTING_HOME_DIR,
    exports.ACTING_SHELL,
    exports.BASE_LINKS_URL,
    exports.COOKIE_JAR,
    exports.REPO_MAJOR_VERSION,
    exports.REPO_REV_EXT,
    exports.TARGET_OS,
    exports.TARGET_OS_NAMES,
    exports.USER_CACHE_DIR,
    exports.INCLUDE,
    exports.MAIN_INSTALL_TARGETS,
    exports.WAVES_CENTRAL_INSTALL_DIR,
    exports.CUSTOM_HEADERS,
    exports.CHECK_WAVES_INSTRUMENT_DATA_DIR,
    exports.WAVES_INSTRUMENT_DATA_DIR,
    exports.SET_ICON_TOOL_PATH,
    exports.DOWNLOAD_TOOL_PATH,
    exports.CREATE_APP_SHORTCUTS,
    exports.PARALLEL_SYNC,
    exports.PARALLEL_DOWNLOAD_METHOD,
    exports.POST_INSTALL_SCRIPT_FILE
];
class InstlYaml {
    constructor() {
        this.yaml = new yaml_1.Yaml();
    }
    static async init() {
        let externalBinaries = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "bin");
        let modulesPath = osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Modules");
        InstlYaml.YamlConfig = {
            wleExecPath: osService_1.osService.osType === types_1.eOSType.mac
                ? osService_1.osService.concatPath(modulesPath, "WavesLicenseEngine.bundle", "Contents", "MacOS", "exec", "wle")
                : osService_1.osService.concatPath(modulesPath, "WavesLicenseEngine.bundle", "Contents", "Win64", "exec", "wle.exe"),
            downloadToolPath: osService_1.osService.osType === types_1.eOSType.mac ? "" : await InstlYaml.getWindowsDownloadToolPath(externalBinaries),
            setIconToolPath: osService_1.osService.osType === types_1.eOSType.mac ? osService_1.osService.concatPath(externalBinaries, "setIcon") : "",
            coexistFixerToolPath: osService_1.osService.osType === types_1.eOSType.mac ? osService_1.osService.concatPath(externalBinaries, "Cofix.bundle", "Contents", "MacOS", "cofix")
                : osService_1.osService.concatPath(externalBinaries, "Cofix.bundle", "Contents", "Win64", "cofix.exe")
        };
    }
    static async getWindowsDownloadToolPath(modulesPath) {
        let result = osService_1.osService.concatPath(modulesPath, "WavesLicenseEngine.bundle", "Contents", "Win32", "curl.exe");
        let curlVersionRegex = /curl ([\d.]+)/i;
        try {
            let osCurlPath = osService_1.osService.concatPath(process.env?.["SystemRoot"] ?? "C:\\Windows", "System32", "curl.exe");
            let stdout = await shellProcess_1.shellProcess.start(`"${osCurlPath}" --version`);
            let osCurlVersion = (0, common_1.extractVersionFromString)(curlVersionRegex.exec(stdout)?.[1] ?? "0");
            if ((0, common_1.compareVersions)(osCurlVersion, (0, common_1.extractVersionFromString)(exports.CURL_VERSION_THAT_SUPPORTS_PARALLEL)) > 0) {
                logger_1.logger.info(`InstlYaml::getWindowsDownloadToolPath Found newer curl version in the windows, using this version`);
                result = osCurlPath;
            }
        }
        catch (e) {
            logger_1.logger.info(`InstlYaml::getWindowsDownloadToolPath unable to detect OS curl version`);
        }
        return result;
    }
    static async getCurlExecutablePath() {
        if (osService_1.osService.osType === types_1.eOSType.mac) {
            try {
                let whichCurl = (await shellProcess_1.shellProcess.start("command -v curl")).trim();
                if (whichCurl) {
                    return whichCurl;
                }
            }
            catch {
            }
            return "curl";
        }
        let externalBinaries = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "bin");
        return InstlYaml.getWindowsDownloadToolPath(externalBinaries);
    }
    withID(id) {
        this.yaml.set(exports.ACTION_ID, id);
        return this;
    }
    forRepository(repo) {
        this.yaml.set(exports.REPO_MAJOR_VERSION, repo.toString());
        return this;
    }
    includeFiles(...fileNames) {
        this.yaml.set(exports.INCLUDE, [...(this.yaml.get(exports.INCLUDE) || []), ...fileNames]);
        return this;
    }
    createShortcuts(create) {
        this.yaml.set(exports.CREATE_APP_SHORTCUTS, create ? exports.INSTL_YES_NO.YES : exports.INSTL_YES_NO.NO);
        return this;
    }
    withProducts(products) {
        this.yaml.set(exports.MAIN_INSTALL_TARGETS, products);
        return this;
    }
    setCentralInstallDir(folder) {
        this.yaml.set(exports.WAVES_CENTRAL_INSTALL_DIR, folder);
        return this;
    }
    cacheDir(folder) {
        this.yaml.set(exports.USER_CACHE_DIR, folder);
        return this;
    }
    forOS(osType) {
        this.yaml.set(exports.TARGET_OS, osType === types_1.eOSType.mac ? exports.MAC : exports.WINDOWS);
        return this;
    }
    forOSNames(osType) {
        this.yaml.set(exports.TARGET_OS_NAMES, osType === types_1.eOSType.mac ? exports.MAC_ARCHITECTURES : exports.WINDOWS_ARCHITECTURES);
        return this;
    }
    addAccessParams(accessParameters, customRepoRev) {
        if (accessParameters) {
            let cookieJarAsString = [`${accessParameters.KeyPairID.Key}=${accessParameters.KeyPairID.Value}`,
                `${accessParameters.Policy.Key}=${accessParameters.Policy.Value}`,
                `${accessParameters.Signature.Key}=${accessParameters.Signature.Value}`].join(";");
            cookieJarAsString = `${accessParameters.ResourceRootUrl}:${cookieJarAsString}`;
            this.yaml.set(exports.REPO_REV_EXT, customRepoRev >= 0 ? `.${customRepoRev}` : "");
            this.yaml.set(exports.BASE_LINKS_URL, `https://${accessParameters.ResourceRootUrl}`);
            this.yaml.set(exports.COOKIE_JAR, [cookieJarAsString]);
        }
        return this;
    }
    addCustomHeaders(headers) {
        this.yaml.set(exports.CUSTOM_HEADERS, [...(this.yaml.get(exports.CUSTOM_HEADERS) || []), ...headers]);
        return this;
    }
    addConfiguration() {
        this.yaml.set(exports.WLE_EXEC_PATH, InstlYaml.YamlConfig.wleExecPath);
        this.yaml.setIf(!!InstlYaml.YamlConfig.setIconToolPath, exports.SET_ICON_TOOL_PATH, InstlYaml.YamlConfig.setIconToolPath);
        this.yaml.setIf(!!InstlYaml.YamlConfig.downloadToolPath, exports.DOWNLOAD_TOOL_PATH, InstlYaml.YamlConfig.downloadToolPath);
        this.yaml.setIf(userSettings_1.userSettings.log.minLogCategory !== userSettings_1.userSettings.defaults.log.minLogCategory, exports.PYTHON_BATCH_LOG_LEVEL, exports.PYTHON_LOG_LEVELS[userSettings_1.userSettings.log.minLogCategory]);
        this.yaml.set(exports.CENTRAL_VERSION, (0, common_1.versionMajorMinorFixToString)(appInformationService_1.appInformationService.version));
        return this;
    }
    addUserInfo(includeUID) {
        let actingUID = includeUID ? osService_1.osService.userInfo.uid : exports.NO_ACTING_GID;
        let actingGID = includeUID ? osService_1.osService.userInfo.gid : exports.NO_ACTING_GID;
        this.yaml.set(exports.ACTING_UID, actingUID);
        this.yaml.set(exports.ACTING_GID, actingGID);
        this.yaml.set(exports.ACTING_USERNAME, osService_1.osService.userInfo.username);
        this.yaml.set(exports.ACTING_HOME_DIR, osService_1.osService.userInfo.homedir);
        this.yaml.set(exports.ACTING_SHELL, osService_1.osService.userInfo.shell);
        return this;
    }
    addNetworkSettings(useLessProcesses) {
        this.yaml.setIf(useLessProcesses || userSettings_1.userSettings.installation.useLessDownloadProcesses, exports.PARALLEL_SYNC, exports.SLOW_NETWORK_DOWNLOAD_PROCESSES);
        return this;
    }
    addDownloadSettings() {
        this.yaml.set(exports.PARALLEL_DOWNLOAD_METHOD, userSettings_1.userSettings.advancedMode.curlExternalParallel ? exports.INSTL_PARALLEL_METHOD.EXTERNAL : exports.INSTL_PARALLEL_METHOD.INTERNAL);
        return this;
    }
    setInstrumentsDataFolderIfNeeded(condition, value) {
        if (value.length > 1 && value.endsWith("\\")) {
            value = value.substring(0, value.length - 1);
        }
        this.yaml.set(exports.WAVES_INSTRUMENT_DATA_DIR, value);
        return this;
    }
    repairInstrumentsDataFolderIfNeeded(condition, instrumentDataFolder) {
        if (condition) {
            this.yaml.set(exports.CHECK_WAVES_INSTRUMENT_DATA_DIR, exports.INSTL_YES_NO.YES);
        }
        return this.setInstrumentsDataFolderIfNeeded(condition, instrumentDataFolder);
    }
    setPostScriptFile(postScriptFile) {
        this.yaml.set(exports.POST_INSTALL_SCRIPT_FILE, postScriptFile);
        return this;
    }
    setExternalDataFolder() {
        this.yaml.set(exports.WAVES_CENTRAL_EXTERNAL_DATA, osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data"));
        return this;
    }
    useLessDownloadProcesses() {
        return this.addNetworkSettings(true);
    }
    async saveToFile(path) {
        if (!await osService_1.osService.writeFile(path, this.toYamlString())) {
            logger_1.logger.error("ShellInstl::saveYamlFile failed with an error");
            return (0, promiseFactory_1.reject)("Failed to save YAML file");
        }
        return path;
    }
    toString() {
        return this.yaml.toString();
    }
    toYamlString() {
        return this.yaml.toYamlString(InstlYaml.sortYamlKeys);
    }
    static sortYamlKeys(key1, key2) {
        let g1 = exports.PROPERTY_PRIORITIES.indexOf(key1);
        if (g1 < 0) {
            return 1;
        }
        let g2 = exports.PROPERTY_PRIORITIES.indexOf(key2);
        if (g2 < 0) {
            return -1;
        }
        return g1 - g2;
    }
}
exports.InstlYaml = InstlYaml;
