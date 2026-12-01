"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WindowsLockingProcessErrorParser = exports.WAIT_FOR_LOCKING_PROCESS_RELEASE_MS = void 0;
const types_1 = require("../../types");
const promiseFactory_1 = require("../../async/promiseFactory");
const utils_1 = require("../../utils");
const translation_1 = require("../../translation/translation");
const common_1 = require("./common");
exports.WAIT_FOR_LOCKING_PROCESS_RELEASE_MS = 10000;
const LOCKING_PROCESS_NAME_REGEX = `${common_1.LOCKING_PROCESS_NAME_PROP_NAME}\\\\?":\\\\?"(.*?)\\\\?"`;
class WindowsLockingProcessErrorParser {
    parse(error, _lastKnownStage) {
        let result = null;
        let lockedFileName = error.object?.[common_1.LOCKED_FILE_INFO_PROP_NAME]?.[common_1.LOCKING_PROCESS_NAME_PROP_NAME]
            || error.message.match(new RegExp(LOCKING_PROCESS_NAME_REGEX))?.[1];
        if (lockedFileName) {
            let message = (0, utils_1.stringFormat)(translation_1.translation.INSTALLATION__INSTL_ERROR__LOCKING_PROCESS__ASSISTANCE_MESSAGE, lockedFileName);
            result = types_1.CentralError.clone(error, { message: message, object: { lockingProcess: lockedFileName } });
        }
        return (0, promiseFactory_1.resolve)(result);
    }
}
exports.WindowsLockingProcessErrorParser = WindowsLockingProcessErrorParser;
