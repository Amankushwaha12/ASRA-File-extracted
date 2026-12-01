"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WinNodeDisk = void 0;
const child_process_1 = require("child_process");
const promiseFactory_1 = require("../../async/promiseFactory");
const utils_1 = require("../../utils");
const logger_1 = require("../../log/logger");
const common_1 = require("../../externalProcess/behaviours/common");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const osService_1 = require("../../os/osService");
const WINDOWS_SIZE_TO_GB = 2 ** 30;
const ASYNC_TIMEOUT_MS = 3000;
const ASYNC_METHOD_TIMED_OUT_RESULT = -1;
var eWinNodeDiskMethod;
(function (eWinNodeDiskMethod) {
    eWinNodeDiskMethod[eWinNodeDiskMethod["centralDiskUtil"] = 0] = "centralDiskUtil";
    eWinNodeDiskMethod[eWinNodeDiskMethod["powershell"] = 1] = "powershell";
    eWinNodeDiskMethod[eWinNodeDiskMethod["dir"] = 2] = "dir";
})(eWinNodeDiskMethod || (eWinNodeDiskMethod = {}));
class WinNodeDisk {
    async getFreeSpaceGB(path) {
        if (WinNodeDisk.alwaysUseSyncMethod) {
            logger_1.logger.warn("WinNodeDisk::getFreeSpaceGB running in sync mode, this is likely due to old windows system");
            return (0, promiseFactory_1.resolve)(WinNodeDisk.getFreeSpaceGBSync(path));
        }
        for (let currentCommandIndex = WinNodeDisk.method; currentCommandIndex <= eWinNodeDiskMethod.dir; currentCommandIndex++) {
            let command = WinNodeDisk.getCommand(path);
            try {
                let result = await (0, promiseFactory_1.first)([shellProcess_1.shellProcess.start(command).then(stdout => WinNodeDisk.parseOutput(stdout)),
                    (0, utils_1.sleep)(ASYNC_TIMEOUT_MS).then(() => ASYNC_METHOD_TIMED_OUT_RESULT)]);
                if (result === ASYNC_METHOD_TIMED_OUT_RESULT) {
                    logger_1.logger.warn("WinNodeDisk::getFreeSpaceGB timeout, will use sync method instead");
                    WinNodeDisk.alwaysUseSyncMethod = true;
                    return WinNodeDisk.getFreeSpaceGBSync(path);
                }
                return result;
            }
            catch (e) {
                WinNodeDisk.method = currentCommandIndex;
                logger_1.logger.warn("WinNodeDisk:getFreeSpaceGB failed for current method", eWinNodeDiskMethod[WinNodeDisk.method], command);
            }
        }
        logger_1.logger.error(`WinNodeDisk::getFreeSpaceGB Cannot detect free space for ${path}`);
        return 0;
    }
    static getFreeSpaceGBSync(path) {
        for (let currentCommandIndex = WinNodeDisk.method; currentCommandIndex <= eWinNodeDiskMethod.dir; currentCommandIndex++) {
            let command = WinNodeDisk.getCommand(path);
            try {
                let output = (0, child_process_1.execSync)(command, common_1.NO_SHELL_SYNC).toString();
                return WinNodeDisk.parseOutput(output);
            }
            catch (err) {
                WinNodeDisk.method = currentCommandIndex;
                logger_1.logger.warn("WinNodeDisk:getFreeSpaceGBSync failed for current method", eWinNodeDiskMethod[WinNodeDisk.method], command);
            }
        }
        return 0;
    }
    static parseOutput(output) {
        let outputAsMultiLines = (0, utils_1.stringToLinesWithoutBlank)(output);
        let result = 0;
        let matches;
        if (outputAsMultiLines.length === 0) {
            logger_1.logger.warn("WinNodeDisk::parseOutput not output to parse");
        }
        else {
            switch (WinNodeDisk.method) {
                case eWinNodeDiskMethod.centralDiskUtil:
                    matches = outputAsMultiLines[0].match(/[0-9]+/);
                    if (matches) {
                        result = parseInt(matches[0]);
                    }
                    break;
                case eWinNodeDiskMethod.powershell:
                    result = Number.parseInt(outputAsMultiLines[0]);
                    break;
                case eWinNodeDiskMethod.dir:
                default:
                    let lastLine = outputAsMultiLines[outputAsMultiLines.length - 1];
                    matches = /\d+\s+[^0-9,.]+([0-9,.]+)/i.exec(lastLine);
                    if (matches && matches.length > 1) {
                        result = Number.parseInt(matches[1].replace(/[.,]/g, ""));
                    }
            }
        }
        if (!isNaN(result)) {
            result = Math.round(result * 100 / WINDOWS_SIZE_TO_GB) / 100;
        }
        return result;
    }
    static getCommand(path) {
        let result;
        let drive = path?.[0] || "C";
        switch (WinNodeDisk.method) {
            case eWinNodeDiskMethod.centralDiskUtil:
                result = `"${osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "bin", "centraldiskutil.exe")}" ${drive}:`;
                break;
            case eWinNodeDiskMethod.powershell:
                result = `powershell.exe (Get-PSDrive ${drive}).Free`;
                break;
            case eWinNodeDiskMethod.dir:
            default:
                result = `dir "${drive}:"`;
        }
        return result;
    }
}
exports.WinNodeDisk = WinNodeDisk;
WinNodeDisk.method = eWinNodeDiskMethod.centralDiskUtil;
WinNodeDisk.alwaysUseSyncMethod = false;
