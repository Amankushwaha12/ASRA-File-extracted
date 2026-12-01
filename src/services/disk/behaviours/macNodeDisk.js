"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MacNodeDisk = void 0;
const path_1 = require("path");
const osService_1 = require("../../os/osService");
const logger_1 = require("../../log/logger");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const MAC_TO_GB_FACTOR = 2 ** 20;
const MAX_DEPTH = 512;
class MacNodeDisk {
    async getFreeSpaceGB(path) {
        return MacNodeDisk.parseOutput(await shellProcess_1.shellProcess.start(MacNodeDisk.getCommand(path)));
    }
    static getCommand(path) {
        return `df -Pk "${MacNodeDisk.firstExistingFolder(path)}" | awk 'NR==2{print $4}'`;
    }
    static firstExistingFolder(path) {
        let parentDirectoryPath = path;
        let parentDirectoryFound = osService_1.osService.existsSync(parentDirectoryPath);
        let limiter = 0;
        while (!parentDirectoryFound) {
            parentDirectoryPath = (0, path_1.normalize)(parentDirectoryPath + '/..');
            parentDirectoryFound = osService_1.osService.existsSync(parentDirectoryPath);
            if (++limiter === MAX_DEPTH) {
                logger_1.logger.error("MacNodeDisk::firstExistingFolder has reached max depth of file system", MAX_DEPTH, "Searched root of", path);
                throw new Error("MacNodeDisk::firstExistingFolder has reached max depth of file system");
            }
        }
        return parentDirectoryPath;
    }
    static parseOutput(output) {
        let result = Number.parseInt(output);
        if (!isNaN(result)) {
            result = Math.round(result * 100 / MAC_TO_GB_FACTOR) / 100;
        }
        return result;
    }
}
exports.MacNodeDisk = MacNodeDisk;
