"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeClearWavesCache = void 0;
const common = __importStar(require("../../instl/common"));
const elevatedProcess_1 = require("../../externalProcess/elevatedProcess");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
const osService_1 = require("../../os/osService");
const types_2 = require("../../os/types");
const centralSettings_1 = require("../../configuration/central/centralSettings");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const utils_1 = require("../../utils");
const decorators_1 = require("../../decorators/decorators");
const appInformationService_1 = require("../../appInformation/appInformationService");
const WINDOWS_REDIRECT_STREAMS = " >nul 2>&1";
const EXIT_CODE_COMMAND = "exit /b 0";
const WLS_FOLDER = "Waves Local Server";
const WPS_FOLDER = "Waves Plugin Server";
class NodeClearWavesCache {
    constructor() {
        this.maxHistory = 6;
    }
    async clearWavesCache() {
        let result = false;
        let scriptFileName = osService_1.osService.concatPath(osService_1.osService.osTempPath, `${appInformationService_1.appInformationService.name}-cleanup-${(new Date()).valueOf()}.${NodeClearWavesCache.getScriptExt()}`);
        try {
            let commands = await this.getCommands();
            await osService_1.osService.writeFile(scriptFileName, commands.join(osService_1.osService.newLineSeparator));
            if (osService_1.osService.makeWritable(scriptFileName)) {
                await elevatedProcess_1.elevatedProcess.start(`"${scriptFileName}"`);
                result = true;
            }
            else {
                logger_1.logger.error("NodeClearWavesCache::clearWavesCache could not make the script file writable");
            }
        }
        catch (e) {
            logger_1.logger.warn("NodeClearWavesCache::clearWavesCache error", types_1.CentralError.parse(e));
        }
        finally {
            try {
                if (!!scriptFileName && osService_1.osService.existsSync(scriptFileName)) {
                    osService_1.osService.deleteSync(scriptFileName);
                }
            }
            catch (e) {
                logger_1.logger.warn("NodeClearWavesCache::clearWavesCache could not remove cleanup script file", scriptFileName, types_1.CentralError.parse(e));
            }
        }
        return result;
    }
    static getDeleteFolderContentsCommand(path, emptyFolder) {
        if (osService_1.osService.osType === types_2.eOSType.mac) {
            return `rm -Rf "${path}" && mkdir -p -m 777 "${path}"`;
        }
        return `robocopy "${emptyFolder}" "${path}" /mir ${WINDOWS_REDIRECT_STREAMS}`;
    }
    static getDeleteFileCommand(path, emptyFolder) {
        let result;
        if (osService_1.osService.osType === types_2.eOSType.mac) {
            result = `rm -Rf "${path}"`;
        }
        else if (osService_1.osService.getFileInfoSync(path).isDirectory) {
            result = `${this.getDeleteFolderContentsCommand(path, emptyFolder)} ${WINDOWS_REDIRECT_STREAMS}
rmdir /s /q "${path}" ${WINDOWS_REDIRECT_STREAMS}`;
        }
        else {
            result = `if exist "${path}" del /s /q "${path.replace(/\//g, "\\")}" ${WINDOWS_REDIRECT_STREAMS}`;
        }
        return result;
    }
    getPreservedCacheFolders() {
        return osService_1.osService.osType === types_2.eOSType.windows ? [WLS_FOLDER, WPS_FOLDER] : [];
    }
    async resetPermissions() {
        if (osService_1.osService.osType === types_2.eOSType.windows) {
            return true;
        }
        let output = await shellProcess_1.shellProcess.start("tccutil reset All com.WavesAudio.central");
        output && logger_1.logger.warn("NodeClearWavesCache::resetPermissions output", output);
        return true;
    }
    async getCommands() {
        let emptyFolder = osService_1.osService.concatPath(osService_1.osService.osTempPath, `${appInformationService_1.appInformationService.name}${(0, utils_1.dateFormat)(new Date(), centralSettings_1.centralSettings.digitsOnlyDateFormat)}`);
        let result = [
            NodeClearWavesCache.getMakeEmptyFolderCommand(emptyFolder),
            ...this.getEmptyFolderExclusionCommands(osService_1.osService.wavesUserCachePath, emptyFolder),
            NodeClearWavesCache.getDeleteFolderContentsCommand(osService_1.osService.wavesUserCachePath, emptyFolder)
        ];
        let macAdditionalPaths = osService_1.osService.osType === types_2.eOSType.mac ? [common.HELPER_PATH] : [];
        let patternsToDelete = [common.INSTALL_PROCESSES_PATH,
            common.COMPLETE_UNLOAD_PROCESSES_PATH,
            common.SHUTDOWN_WLS_PATH,
            common.CLEAR_DAW_CACHE_PATH,
            common.UNINSTALL_PROCESSES_PATH,
            common.SCAN_PROCESSES_PATH,
            common.CREATE_PROCESSES_PATH,
            common.OFFLINE_PROCESSES_PATH,
            common.VERSION_MANAGER_PATH,
            common.PERMISSION_FIXER_PATH,
            common.TEST_INSTL_PATH,
            common.COFIX_LOG_PATH,
            ...macAdditionalPaths].map(p => osService_1.osService.concatPath(osService_1.osService.dumpPath, p, "**/*"));
        let patternsToDeleteWithoutHistory = [osService_1.osService.concatPath(osService_1.osService.dumpPath, `${centralSettings_1.centralSettings.logFilePrefix}!(*.log)`)];
        let filesToDelete = [...await this.getFilesFromPatterns(patternsToDelete), ...await this.getFilesFromPatterns(patternsToDeleteWithoutHistory, 0)];
        result.push(...filesToDelete.map(f => NodeClearWavesCache.getDeleteFileCommand(f, emptyFolder)));
        result.push(NodeClearWavesCache.getDeleteFolderContentsCommand(osService_1.osService.concatPath(osService_1.osService.internalCachePath, "data"), emptyFolder));
        result.push(NodeClearWavesCache.getDeleteEmptyFolderCommand(emptyFolder));
        if (osService_1.osService.osType === types_2.eOSType.windows) {
            result.push(EXIT_CODE_COMMAND);
        }
        if ((0, utils_1.isDev)()) {
            logger_1.logger.warn("Cleanup script command", ...result.map(r => `${r}${osService_1.osService.newLineSeparator}`));
        }
        return result;
    }
    async getFilesFromPatterns(cleanupPatterns, maxHistory) {
        let result = [];
        maxHistory ??= this.maxHistory;
        try {
            let sortMethod = (f1, f2) => Number(f1.date) - Number(f2.date);
            for (let pattern of cleanupPatterns) {
                let files = await osService_1.osService.search(pattern);
                if (files.length < maxHistory) {
                    continue;
                }
                let scannedFiles = [];
                for (let fileName of files) {
                    try {
                        scannedFiles.push({
                            name: fileName,
                            date: osService_1.osService.getFileInfoSync(fileName).modified
                        });
                    }
                    catch (e) {
                        logger_1.logger.warn("NodeClearWavesCache::getFilesFromPatterns skipped file", fileName);
                    }
                }
                let sorted = scannedFiles.sort(sortMethod);
                for (let i = 0; i < scannedFiles.length - maxHistory; ++i) {
                    result.push(sorted[i].name);
                }
            }
            return result;
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.error("NodeClearWavesCache::getFilesFromPatterns", parsedError.message);
            return result;
        }
    }
    static getScriptExt() {
        return osService_1.osService.osType === types_2.eOSType.mac ? "sh" : "bat";
    }
    static getMakeEmptyFolderCommand(path) {
        return osService_1.osService.osType === types_2.eOSType.mac ? `mkdir -p -m 777 "${path}"` :
            `mkdir "${path}" ${WINDOWS_REDIRECT_STREAMS}`;
    }
    getEmptyFolderExclusionCommands(cachePath, emptyFolder) {
        return this.getPreservedCacheFolders().map(folder => `robocopy "${osService_1.osService.concatPath(cachePath, folder)}" "${osService_1.osService.concatPath(emptyFolder, folder)}" /e ${WINDOWS_REDIRECT_STREAMS}`);
    }
    static getDeleteEmptyFolderCommand(path) {
        return osService_1.osService.osType === types_2.eOSType.mac ? `rm -Rf "${path}"` :
            `rmdir "${path}" ${WINDOWS_REDIRECT_STREAMS}`;
    }
}
exports.NodeClearWavesCache = NodeClearWavesCache;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("NodeClearWavesCache::clearWavesCache")
], NodeClearWavesCache.prototype, "clearWavesCache", null);
