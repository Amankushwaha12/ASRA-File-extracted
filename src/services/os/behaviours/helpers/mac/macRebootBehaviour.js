"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MacRebootBehaviour = void 0;
const shellProcess_1 = require("../../../../externalProcess/shellProcess");
const logger_1 = require("../../../../log/logger");
const types_1 = require("../../../../types");
class MacRebootBehaviour {
    async reboot(silent) {
        try {
            let s = await shellProcess_1.shellProcess.start("osascript -e 'tell app \"loginwindow\" to «event aevtrrst»'");
            logger_1.logger.info(`MacRebootBehaviour::reboot output of shutdown command - silent ${silent}`, s);
            return true;
        }
        catch (e) {
            logger_1.logger.error("MacRebootBehaviour::reboot", types_1.CentralError.parse(e).message);
            return false;
        }
    }
}
exports.MacRebootBehaviour = MacRebootBehaviour;
