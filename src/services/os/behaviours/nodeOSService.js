"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeOSService = void 0;
const mkpath_1 = __importDefault(require("mkpath"));
const glob_1 = require("glob");
const os_1 = require("os");
const path_1 = require("path");
const semver_1 = require("semver");
const fs_1 = require("fs");
const jsonfile_1 = require("jsonfile");
const types_1 = require("../types");
const logger_1 = require("../../log/logger");
const promiseFactory_1 = require("../../async/promiseFactory");
const common_1 = require("../../version/common");
const types_2 = require("../../types");
const dialogService_1 = require("../../dialog/dialogService");
const macRebootBehaviour_1 = require("./helpers/mac/macRebootBehaviour");
const winRebootHelper_1 = require("./helpers/windows/winRebootHelper");
const translation_1 = require("../../translation/translation");
const centralSettings_1 = require("../../configuration/central/centralSettings");
const nodeOSDictionary_1 = require("./nodeOSDictionary");
const utils_1 = require("../../utils");
const common_2 = require("../../configuration/central/common");
const common_3 = require("./common");
const nodeMacGetHostSystemType_1 = require("./helpers/mac/nodeMacGetHostSystemType");
const nodeWindowsGetHostSystemType_1 = require("./helpers/windows/nodeWindowsGetHostSystemType");
const readWriteExecFlag = 0o777;
const accessReadWriteExecFlags = fs_1.constants.R_OK | fs_1.constants.W_OK | fs_1.constants.X_OK;
class NodeOSService {
    constructor(getAppPathBehaviour, quitRelaunchBehaviour, systemMetadataBehaviour, systemReportBehaviour, getSizeBehaviour, shellVersionBehaviour, appFocusBehaviour) {
        this.osType = process.platform === common_3.NODE_MAC_PROCESS_PLATFORM ? types_1.eOSType.mac : types_1.eOSType.windows;
        this.quitRelaunchBehaviour = quitRelaunchBehaviour;
        this.newLineSeparator = os_1.EOL;
        this.homePath = getAppPathBehaviour.homePath;
        this.computerName = (0, os_1.hostname)();
        this.appDataPath = getAppPathBehaviour.appDataPath;
        this.appPath = getAppPathBehaviour.appPath;
        this.internalCachePath = getAppPathBehaviour.internalCachePath;
        this.documentsPath = getAppPathBehaviour.documentsPath;
        this.desktopPath = getAppPathBehaviour.desktopPath;
        this.promisifiedExists = (0, promiseFactory_1.promisify)(fs_1.access);
        this.promisifiedReadFile = (0, promiseFactory_1.promisify)(fs_1.readFile);
        this.promisifiedWriteFile = (0, promiseFactory_1.promisify)(fs_1.writeFile);
        this.promisifiedMakePath = (0, promiseFactory_1.promisify)(mkpath_1.default);
        this.promisifiedStat = (0, promiseFactory_1.promisify)(fs_1.stat);
        this.promisifiedOpen = (0, promiseFactory_1.promisify)(fs_1.open);
        this.promisifiedFileDescriptorStat = (0, promiseFactory_1.promisify)(fs_1.fstat);
        this.promisifiedRead = (0, promiseFactory_1.promisify)(fs_1.read);
        this.promisifiedClose = (0, promiseFactory_1.promisify)(fs_1.close);
        this.externalResourcesPath = getAppPathBehaviour.externalResourcesPath;
        this.metadata = systemMetadataBehaviour;
        this.systemReportBehaviour = systemReportBehaviour;
        this.getSizeBehaviour = getSizeBehaviour;
        this.shellVersionBehaviour = shellVersionBehaviour;
        this.appFocusBehaviour = appFocusBehaviour;
        if (this.osType === types_1.eOSType.mac) {
            this.osName = "macOS";
            this.wavesLogsPath = this.concatPath(this.homePath, "Library", "Logs", "Waves Audio");
            this.wavesSharedDataPath = this.concatPath("/", "Library", "Application Support", "Waves");
            this.wavesUserCachePath = this.concatPath(this.homePath, "Library", "Caches", "Waves Audio");
            this.wavesSoftwareRootPath = this.concatPath("/", "Applications", "Waves");
            this.wavesDataPath = this.concatPath(this.wavesSoftwareRootPath, "Data");
            this.wavesPreferencePath = this.concatPath(this.homePath, "Library", "Preferences", "Waves Preferences");
            this.osArchitecture = types_1.eOSArchitecture.x64;
            this.rebootHelper = new macRebootBehaviour_1.MacRebootBehaviour();
            this.hostType = new nodeMacGetHostSystemType_1.NodeMacGetHostSystemType().getHostType(this.wavesSharedDataPath, this.metadata);
        }
        else {
            this.osName = "Windows";
            this.wavesLogsPath = this.concatPath(this.homePath, "AppData", "Local", "Waves Audio", "Logs");
            this.wavesSharedDataPath = this.concatPath(process.env.PROGRAMDATA || this.appDataPath, "Waves Audio");
            this.wavesUserCachePath = this.concatPath(process.env.LOCALAPPDATA || this.appDataPath, "Waves Audio");
            this.wavesSoftwareRootPath = this.concatPath(process.env["PROGRAMFILES(X86)"] || process.env.PROGRAMFILES || this.appDataPath, "Waves");
            this.wavesDataPath = this.concatPath(this.wavesSoftwareRootPath, "Data");
            this.wavesPreferencePath = this.concatPath(this.appDataPath, "Waves Audio", "Preferences");
            this.osArchitecture = (process.arch === "x64" || process.env.hasOwnProperty("PROCESSOR_ARCHITEW6432")) ? types_1.eOSArchitecture.x64 : types_1.eOSArchitecture.x86;
            this.rebootHelper = new winRebootHelper_1.WinRebootHelper();
            this.hostType = new nodeWindowsGetHostSystemType_1.NodeWindowsGetHostSystemType().getHostType(this.wavesSharedDataPath, this.metadata);
        }
        this.osVersion = (0, common_1.extractVersionFromString)(NodeOSService.parseOSVersion(this.osType));
        this.osDescription = `${this.osName} ${this.osVersion.major}.${this.osVersion.minor}`;
        this.wavesOnlineIndexPath = this.concatPath(this.wavesSharedDataPath, "Central");
        this.dumpPath = this.getDumpFolder();
        this.userInfo = (0, os_1.userInfo)();
        let minOSVersion = (0, common_2.getMinRequiredOSByRepositoryKeys)(this.osType, [centralSettings_1.centralSettings.centralOneRepository]);
        this.osSupported = (0, common_1.compareVersions)(minOSVersion, this.osVersion) <= 0;
        logger_1.logger.info("NodeOSService::", this);
    }
    concatPath(...paths) {
        return path_1.join.apply(this, paths);
    }
    normalizePath(path) {
        return (0, path_1.normalize)(path);
    }
    async exists(filePath) {
        let result = false;
        try {
            filePath = this.resolvePath(filePath);
            if (await this.promisifiedExists(filePath)) {
                logger_1.logger.verbose("NodeOSService::exists", filePath, "not exist");
            }
            else {
                result = true;
            }
        }
        catch {
            logger_1.logger.verbose("NodeOSService::exists failed to access", filePath);
        }
        return result;
    }
    existsSync(filePath) {
        return (0, fs_1.existsSync)(this.resolvePath(filePath));
    }
    async readFile(path) {
        let buffer = await this.promisifiedReadFile(path);
        return buffer.toString();
    }
    async readFileWithOffset(path, startIndex) {
        let fileID = 0;
        try {
            fileID = await this.promisifiedOpen(path, fs_1.constants.O_RDONLY);
            let stat = await this.promisifiedFileDescriptorStat(fileID);
            let bytesToRead = Math.max(stat.size - startIndex, 0);
            if (bytesToRead === 0) {
                return { bytesRead: 0, content: "" };
            }
            let buffer = Buffer.alloc(bytesToRead);
            let content = await this.promisifiedRead(fileID, buffer, 0, bytesToRead, startIndex);
            return { bytesRead: content.bytesRead, content: content.buffer.toString("utf8", 0, content.bytesRead) };
        }
        finally {
            fileID && await this.promisifiedClose(fileID);
        }
    }
    readFileSync(path) {
        return (0, fs_1.readFileSync)(path).toString();
    }
    async copyFile(from, to) {
        let result = false;
        try {
            let fileContent = await this.promisifiedReadFile(from);
            let writeFileError = await this.promisifiedWriteFile(to, fileContent);
            if (writeFileError) {
                logger_1.logger.error("NodeOSService::copyFile failed to access file", to, types_2.CentralError.parse(writeFileError));
            }
            else {
                result = true;
            }
        }
        catch (e) {
            logger_1.logger.error("NodeOSService::copyFile failed copying", from, "to", to, types_2.CentralError.parse(e));
        }
        return result;
    }
    writeFile(path, content) {
        return this.promisifiedWriteFile(path, content)
            .then(() => true)
            .catch(() => false);
    }
    writeFileSync(path, content, options) {
        let result = false;
        try {
            (0, fs_1.writeFileSync)(path, content, options);
            result = true;
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            logger_1.logger.error("NodeOSService::writeFileSync failed", parsedError);
        }
        return result;
    }
    async readJson(path) {
        return (0, jsonfile_1.readFile)(path);
    }
    readJsonSync(path) {
        return (0, jsonfile_1.readFileSync)(path);
    }
    async writeJson(path, content) {
        let result = false;
        try {
            await (0, jsonfile_1.writeFile)(path, content, { spaces: 2 });
            result = true;
        }
        catch (e) {
            logger_1.logger.error("NodeOSService::writeJson failed writing to", path, types_2.CentralError.parse(e));
        }
        return result;
    }
    async makePath(path) {
        if (!await this.isRootMounted(path)) {
            logger_1.logger.error("NodeOSService::makePath root is not mounted", path);
            return false;
        }
        return this.promisifiedMakePath(path)
            .then(() => true)
            .catch(() => false);
    }
    makePathSync(path) {
        let result = false;
        if (!(0, fs_1.existsSync)(NodeOSService.extractRoot(path))) {
            logger_1.logger.error("NodeOSService::makePathSync root is not mounted", path);
            return result;
        }
        try {
            mkpath_1.default.sync(path);
            result = true;
        }
        catch (e) {
            logger_1.logger.error("NodeOSService::makePathSync failed", path, types_2.CentralError.parse(e));
        }
        return result;
    }
    isRootMounted(path) {
        return this.exists(NodeOSService.extractRoot(path));
    }
    static extractRoot(path) {
        try {
            return (0, path_1.parse)((0, path_1.resolve)(path)).root;
        }
        catch (e) {
            logger_1.logger.error("NodeOSService::extractRoot failed", path, types_2.CentralError.parse(e));
            return "";
        }
    }
    deleteSync(path) {
        let result = false;
        try {
            (0, fs_1.unlinkSync)(path);
            result = true;
        }
        catch (e) {
            logger_1.logger.error("NodeOSService::deleteSync failed", path, types_2.CentralError.parse(e));
        }
        return result;
    }
    extractDirectory(filePath) {
        return (0, path_1.dirname)(filePath);
    }
    extractName(filePath) {
        return (0, path_1.basename)(filePath);
    }
    extractExtension(filePath) {
        return (0, path_1.extname)(filePath);
    }
    getDumpFolder() {
        let possiblePaths = [this.concatPath(this.appDataPath, "Waves Audio", "Waves Central", "Logs"),
            this.concatPath(this.osTempPath, "Waves Central")];
        for (let path of possiblePaths) {
            try {
                if (!(0, fs_1.existsSync)(path)) {
                    mkpath_1.default.sync(path, readWriteExecFlag);
                }
                else {
                    try {
                        (0, fs_1.accessSync)(path, accessReadWriteExecFlags);
                    }
                    catch {
                        (0, fs_1.chmodSync)(path, readWriteExecFlag);
                    }
                }
                return path;
            }
            catch {
                logger_1.logger.critical(`${this.constructor.name}::getDumpFolder failed to change permissions for folder`, path);
            }
        }
        throw new Error("Failed to create temp dir");
    }
    async isPathWritable(path) {
        let result = false;
        try {
            result = !await this.promisifiedExists(path, fs_1.constants.R_OK | fs_1.constants.W_OK);
        }
        catch (e) {
            logger_1.logger.warn(`${this.constructor.name}::isPathWritable failed`, path);
        }
        return result;
    }
    makeWritable(path) {
        try {
            (0, fs_1.chmodSync)(path, readWriteExecFlag);
            (0, fs_1.accessSync)(path, accessReadWriteExecFlags);
        }
        catch {
            return false;
        }
        return true;
    }
    async reboot(silent) {
        try {
            await this.rebootHelper.reboot(silent);
            if (!silent) {
                await dialogService_1.dialogService.showOKDialog("", translation_1.translation.PROGRESS__RESTART_CLICK_TO_CLOSE_CENTRAL_TITLE);
            }
            return this.closeApp(false);
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::reboot failed`);
            await dialogService_1.dialogService.showOKDialog("", translation_1.translation.PROGRESS__FAILED_TO_RESTART_PLEASE_RESTART_MANUALLY);
            await this.closeApp(false);
            return false;
        }
    }
    closeApp(relaunch) {
        return this.quitRelaunchBehaviour.quit(relaunch);
    }
    get osTempPath() {
        return (0, os_1.tmpdir)();
    }
    getSizeGB(path) {
        return this.getSizeBehaviour.getSizeGB(path);
    }
    async getFileInfo(path) {
        return NodeOSService.statToFileInformation(await this.promisifiedStat(this.resolvePath(path)));
    }
    getFileInfoSync(path) {
        return NodeOSService.statToFileInformation((0, fs_1.statSync)(this.resolvePath(path)));
    }
    static statToFileInformation(resultStats) {
        return {
            created: new Date(resultStats.birthtime),
            modified: new Date(resultStats.mtime),
            isDirectory: resultStats.isDirectory(),
            isSymLink: resultStats.isSymbolicLink(),
            isFile: resultStats.isFile(),
            size: resultStats.size
        };
    }
    searchSync(...patterns) {
        return (0, glob_1.globSync)(this.globPatternsToFixedString(patterns));
    }
    search(...patterns) {
        return (0, glob_1.glob)(this.globPatternsToFixedString(patterns));
    }
    globPatternsToFixedString(patterns) {
        patterns = this.osType === types_1.eOSType.mac ? patterns
            : patterns.map(p => (0, utils_1.globPatternFixer)(p));
        return (0, utils_1.globPatternsToString)(patterns);
    }
    static parseOSVersion(osType) {
        let result = process.getSystemVersion();
        if (osType === types_1.eOSType.mac) {
            return result;
        }
        let coercedVersion = (0, semver_1.coerce)(result);
        if (!coercedVersion) {
            return result;
        }
        for (let pattern in nodeOSDictionary_1.winVersions) {
            if (!nodeOSDictionary_1.winVersions.hasOwnProperty(pattern)) {
                continue;
            }
            if ((0, semver_1.satisfies)(coercedVersion, pattern)) {
                result = nodeOSDictionary_1.winVersions[pattern].version;
                break;
            }
        }
        return result;
    }
    resolvePath(pathToResolve) {
        return pathToResolve?.startsWith("..") ? (0, path_1.resolve)(this.appPath, pathToResolve) : pathToResolve;
    }
    createSysInfo() {
        return this.systemReportBehaviour.createSysInfo();
    }
    getShellVersion() {
        return this.shellVersionBehaviour.getShellVersion();
    }
    toBase64(str) {
        return Buffer.from(str).toString("base64");
    }
    fromBase64(str) {
        return Buffer.from(str, "base64").toString();
    }
    bringAppToFocus() {
        return this.appFocusBehaviour.bringAppToFocus();
    }
}
exports.NodeOSService = NodeOSService;
