"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DownloadErrorParser = void 0;
const types_1 = require("../../types");
const promiseFactory_1 = require("../../async/promiseFactory");
const utils_1 = require("../../utils");
const translation_1 = require("../../translation/translation");
const userSettings_1 = require("../../configuration/user/userSettings");
class DownloadErrorParser {
    async parse(error, _lastKnownStage) {
        let result = null;
        let errorType = this.errorType(error);
        let message;
        switch (errorType) {
            case "permission":
                let permissionFixer = { ...userSettings_1.userSettings.permissionFixer, lastRunVersion: 0 };
                await userSettings_1.userSettings.update({ permissionFixer });
                message = (0, utils_1.stringFormat)(translation_1.translation.INSTALLATION__PERMISSION_ISSUE__ASSISTANCE_MESSAGE);
                break;
            case "connection":
                message = translation_1.translation.INSTALLATION__INSTL_ERROR__SYNC__ASSISTANCE_MESSAGE;
                break;
            case "diskSpace":
                message = translation_1.translation.INSTALLATION__INSUFFICIENT_DISK_SPACE__ASSISTANCE_MESSAGE;
                break;
            case "badChecksum":
                message = (0, utils_1.stringFormat)(translation_1.translation.INSTALLATION__BAD_CHECKSUM__ASSISTANCE_MESSAGE, `[action:clearCache|${translation_1.translation.INSTALLATION__BAD_CHECKSUM__ASSISTANCE_MESSAGE_LINK}]`);
        }
        if (message) {
            result = types_1.CentralError.clone(error, { message: message });
        }
        return (0, promiseFactory_1.resolve)(result);
    }
    errorType(error) {
        let relevantErrString = error.object?.exception_str ?? "";
        if (!!error.object?.obj__dict__?.stderr) {
            relevantErrString = relevantErrString.concat(error.object.obj__dict__.stderr);
        }
        if (relevantErrString === "") {
            return "";
        }
        let expStr = relevantErrString;
        let patterns = {
            "permission": /write error|Operation not permitted|Permission denied|Access is denied/i,
            "diskSpace": /No space left on device/i,
            "badChecksum": /Bad checksum/i,
            "connection": /Failed to connect to host|HTTP page not retrieved|The read operation timed out/i
        };
        for (let key in patterns) {
            let reg = patterns[key];
            if (reg.test(expStr)) {
                return key;
            }
        }
        return "";
    }
}
exports.DownloadErrorParser = DownloadErrorParser;
