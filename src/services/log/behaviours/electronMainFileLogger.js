"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainFileLogger = void 0;
const fs_1 = require("fs");
const path_1 = require("path");
const types_1 = require("../types");
const osService_1 = require("../../os/osService");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const common_1 = require("./common");
const centralSettings_1 = require("../../configuration/central/centralSettings");
const utils_1 = require("../../utils");
class ElectronMainFileLogger {
    constructor(path) {
        this.minLogCategory = types_1.eLogCategory.error;
        this.startSize = 0;
        this.maxSize = 10 * (2 ** 20);
        this.maxHistory = 5;
        this.baseFileName = `${centralSettings_1.centralSettings.logFilePrefix}.log`;
        this.path = osService_1.osService.concatPath(path, this.baseFileName);
        this.rendererBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.LOGGER_EVENT_HANDLER);
        this.rendererBridge.subscribe(ea => this.writeLog(...ea.data.args));
        this.rendererLogLevelChangedBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.LOGGER_MIN_LEVEL_CHANGED_HANDLER);
        this.rendererLogLevelChangedBridge.subscribe(newLogLevel => this.minLogCategory = newLogLevel.data);
    }
    writeLog(...args) {
        if (!args) {
            return;
        }
        this.makeSureFileIsOpened();
        if (!this.logFileStream) {
            return;
        }
        this.logFileStream.write(ElectronMainFileLogger.handleArgs(args));
        this.rotateFileIfNeeded();
    }
    static handleArgs(args) {
        return (0, common_1.joinLogArgs)((0, common_1.parseFirstArgAsDate)(args, "yyyy/mm/dd HH:MM:ss")) + osService_1.osService.newLineSeparator;
    }
    makeSureFileIsOpened() {
        if (!this.logFileStream || !this.logFileStream.writable) {
            if (this.logFileStream) {
                this.logFileStream.close();
            }
            this.logFileStream = (0, fs_1.createWriteStream)(this.path, { flags: "a" });
            try {
                this.startSize = (0, fs_1.statSync)(this.logFileStream.path).size;
            }
            catch (e) {
                this.startSize = 0;
            }
        }
    }
    rotateFileIfNeeded() {
        if (!this.logFileStream) {
            return;
        }
        if (this.startSize + this.logFileStream.bytesWritten > this.maxSize) {
            this.logFileStream.end();
            try {
                let name = this.getRotatedFileName();
                (0, fs_1.renameSync)(this.path, osService_1.osService.concatPath((0, path_1.dirname)(this.path), name));
            }
            catch (e) {
                console.log("error has occurred on rotateFileIfNeeded", e);
            }
            this.startSize = 0;
            this.makeSureFileIsOpened();
        }
    }
    getRotatedFileName() {
        let result = `Waves-Central-${(0, utils_1.dateFormat)(new Date(), "yyyy-mm-dd-HH-MM-ss")}.log`;
        try {
            let archivedFiles = (0, fs_1.readdirSync)(osService_1.osService.dumpPath)
                .filter(fileName => fileName.startsWith(this.baseFileName) && !fileName.endsWith(".log"));
            if (archivedFiles.length < this.maxHistory) {
                return `${this.baseFileName}${archivedFiles.length + 1}`;
            }
            else {
                let sorted = archivedFiles.map(fileName => {
                    return {
                        name: fileName,
                        date: new Date((0, fs_1.statSync)(osService_1.osService.concatPath(osService_1.osService.dumpPath, fileName)).mtime)
                    };
                }).sort((f1, f2) => {
                    return Number(f1.date) - Number(f2.date);
                });
                if (sorted) {
                    return sorted[0].name;
                }
            }
        }
        catch (e) {
            console.log("nodeMainLogFile error while rotating log file", e);
        }
        return result;
    }
    log(...args) {
        if (args.length === 0 || !args[0]) {
            return;
        }
        this.writeLog(...args);
    }
    verbose(...args) {
        this.logIf(types_1.eLogCategory.verbose, args);
    }
    info(...args) {
        this.logIf(types_1.eLogCategory.info, args);
    }
    warn(...args) {
        this.logIf(types_1.eLogCategory.warning, args);
    }
    error(...args) {
        this.logIf(types_1.eLogCategory.error, args);
    }
    critical(...args) {
        this.logIf(types_1.eLogCategory.critical, args);
    }
    logIf(category, args) {
        if (this.minLogCategory <= category) {
            this.writeLog(...args);
        }
    }
}
exports.ElectronMainFileLogger = ElectronMainFileLogger;
