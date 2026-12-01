"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeMacProcessList = void 0;
const shellProcess_1 = require("../../externalProcess/shellProcess");
const path_1 = require("path");
const utils_1 = require("../../utils");
class NodeMacProcessList {
    async getProcesses() {
        let result = [];
        let output = await shellProcess_1.shellProcess.start("ps ax -ww -o pid=,comm=");
        if (output) {
            for (let line of (0, utils_1.stringToLinesWithoutBlank)(output)) {
                if (!line) {
                    continue;
                }
                let matches = MAC_PROCESS_LIST_REGEX.exec(line.trimEnd());
                if (matches && matches.length > 2) {
                    result.push({
                        pid: Number(matches[1]),
                        processName: (0, path_1.basename)(matches[2])
                    });
                }
            }
        }
        return result;
    }
}
exports.NodeMacProcessList = NodeMacProcessList;
const MAC_PROCESS_LIST_REGEX = /(\d+)\s+(.+)/i;
