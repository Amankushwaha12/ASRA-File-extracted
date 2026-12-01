"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WinRebootHelper = void 0;
const elevatedProcess_1 = require("../../../../externalProcess/elevatedProcess");
const logger_1 = require("../../../../log/logger");
const types_1 = require("../../../../types");
class WinRebootHelper {
    async reboot(silent) {
        try {
            let command = `shutdown /r /t ${silent ? "0" : "30"}`;
            let res = await elevatedProcess_1.elevatedProcess.start(command);
            logger_1.logger.info(`WinRebootHelper::reboot output of shutdown command - silent ${silent}`, res);
            return true;
        }
        catch (e) {
            logger_1.logger.error("WinRebootHelper::reboot error", types_1.CentralError.parse(e).message);
            return false;
        }
    }
}
exports.WinRebootHelper = WinRebootHelper;
