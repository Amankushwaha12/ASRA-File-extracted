"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeWindowsProcessListBehaviour = void 0;
const path_1 = require("path");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const utils_1 = require("../../utils");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
class NodeWindowsProcessListBehaviour {
    async getProcesses() {
        let result = [];
        try {
            let output = await shellProcess_1.shellProcess.start("tasklist /FO CSV");
            if (output) {
                let lines = (0, utils_1.stringToLinesWithoutBlank)(output);
                for (let i = 1; i < lines.length; ++i) {
                    let [name, pid] = lines[i].split(",");
                    name = this.trimEdges(name);
                    pid = this.trimEdges(pid);
                    if (name && pid) {
                        let parsedPid = Number.parseInt(pid);
                        if (isNaN(parsedPid)) {
                            continue;
                        }
                        result.push({
                            pid: parsedPid,
                            processName: (0, path_1.basename)(name, ".exe")
                        });
                    }
                }
            }
            return result;
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::getProcesses process failed`, parsedError.message, parsedError.stack);
            throw parsedError;
        }
    }
    trimEdges(str) {
        return str.slice(1, str.length - 1);
    }
}
exports.NodeWindowsProcessListBehaviour = NodeWindowsProcessListBehaviour;
