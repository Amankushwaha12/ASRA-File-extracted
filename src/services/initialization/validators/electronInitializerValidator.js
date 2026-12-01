"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronInitializerValidator = void 0;
const logger_1 = require("../../log/logger");
const electronMainErrorCommon_1 = require("../../error/behaviours/electronMainErrorCommon");
const centralErrorCodes_1 = require("../../error/centralErrorCodes");
const types_1 = require("../types");
class ElectronInitializerValidator {
    async validateUserName(username) {
        let result = types_1.eInitializationValidationResult.failedValidation;
        if (username && !this.isUsernameValid(username)) {
            logger_1.logger.warn(`ElectronWindowsInitializerValidator::checkOSUserName username ${username} contains non-english characters`);
            let shouldContinue = await (0, electronMainErrorCommon_1.showDialogWithButtons)((0, electronMainErrorCommon_1.getErrorDialogTitle)(), centralErrorCodes_1.centralErrorCode.GENERAL_USER_NAME_CONTAINS_NON_ENGLISH_CHARACTERS.userText, ["Close", "Continue"], 1) === 1;
            if (!shouldContinue) {
                logger_1.logger.warn(`common::validateUserName username ${username} contains non-english characters, selected - Close`);
                result = types_1.eInitializationValidationResult.aborted;
            }
            else {
                logger_1.logger.critical(`common::validateUserName username ${username} contains non-english characters, selected - Continue`);
                result = types_1.eInitializationValidationResult.success;
            }
        }
        else {
            result = types_1.eInitializationValidationResult.success;
        }
        return result;
    }
    isUsernameValid(str) {
        let regex = /^[a-zA-Z0-9._\- ]+$/;
        return regex.test(str);
    }
}
exports.ElectronInitializerValidator = ElectronInitializerValidator;
