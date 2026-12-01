"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMacInitializerValidator = void 0;
const electron_1 = require("electron");
const types_1 = require("../types");
const osService_1 = require("../../os/osService");
const types_2 = require("../../os/types");
const utils_1 = require("../../utils");
const logger_1 = require("../../log/logger");
const appInformationService_1 = require("../../appInformation/appInformationService");
const types_3 = require("../../types");
const electronMainErrorCommon_1 = require("../../error/behaviours/electronMainErrorCommon");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const translation_1 = require("../../translation/translation");
const electronInitializerValidator_1 = require("./electronInitializerValidator");
class ElectronMacInitializerValidator extends electronInitializerValidator_1.ElectronInitializerValidator {
    constructor(settingsFileName) {
        super();
        this.settings = null;
        if (osService_1.osService.existsSync(settingsFileName)) {
            try {
                this.settings = osService_1.osService.readJsonSync(settingsFileName);
            }
            catch (e) {
                logger_1.logger.warn(`${this.constructor.name}:: can't read "${settingsFileName}"`);
            }
        }
    }
    async validate(initializationResult) {
        let result = await ElectronMacInitializerValidator.validateAppLocation(initializationResult);
        if (result !== types_1.eInitializationValidationResult.success) {
            return result;
        }
        result = await ElectronMacInitializerValidator.checkOSTempFolder(initializationResult);
        if (result !== types_1.eInitializationValidationResult.success) {
            return result;
        }
        result = await ElectronMacInitializerValidator.validateAppNotRunningAsSudo(initializationResult);
        if (result !== types_1.eInitializationValidationResult.success) {
            return result;
        }
        return await this.checkOSUserName(initializationResult);
    }
    static async validateAppLocation(initializationResult) {
        if (osService_1.osService.osType === types_2.eOSType.mac && !(0, utils_1.isDev)() && !electron_1.app.isInApplicationsFolder()) {
            try {
                logger_1.logger.warn("ElectronMacInitializerValidator::validateAppLocation app is not on the application folder", electron_1.app.getAppPath());
                let shouldMove = await (0, electronMainErrorCommon_1.showDialogWithButtons)(translation_1.translation.MOVE_TO_APPLICATIONS_FOLDER_TITLE, "", [translation_1.translation.DO_NOT_MOVE_TO_APPLICATIONS_BUTTON, translation_1.translation.MOVE_TO_APPLICATIONS_BUTTON], 1) === 1;
                if (!shouldMove) {
                    logger_1.logger.error("ElectronMacInitializerValidator::validateAppLocation user chose to move the app manfully");
                    return types_1.eInitializationValidationResult.aborted;
                }
                if (!electron_1.app.moveToApplicationsFolder()) {
                    logger_1.logger.error("ElectronMacInitializerValidator::validateAppLocation failed to move application");
                    initializationResult.errorMessage = translation_1.translation.MOVE_TO_APPLICATIONS_FOLDER_ERROR_MESSAGE;
                    return types_1.eInitializationValidationResult.failedSilent;
                }
                else {
                    logger_1.logger.critical("ElectronMacInitializerValidator::validateAppLocation application was moved and will be restarted");
                    return types_1.eInitializationValidationResult.restarting;
                }
            }
            catch (copyError) {
                logger_1.logger.error(copyError);
                initializationResult.errorMessage = (0, utils_1.stringFormat)(translation_1.translation.MOVE_TO_APPLICATIONS_FOLDER_FAILED_ERROR_MESSAGE, appInformationService_1.appInformationService.name);
                return types_1.eInitializationValidationResult.failedValidation;
            }
        }
        return types_1.eInitializationValidationResult.success;
    }
    static async validateAppNotRunningAsSudo(initializationResult) {
        if (osService_1.osService.osType === types_2.eOSType.mac) {
            if (osService_1.osService.homePath.startsWith("/var/root")) {
                logger_1.logger.warn("user is running central as root");
                let shouldExitCentral = await (0, electronMainErrorCommon_1.showDialogWithButtons)((0, utils_1.stringFormat)(translation_1.translation.RUN_AS_SUDO_MESSAGE, appInformationService_1.appInformationService.name), "", [translation_1.translation.RUN_AS_SUDO_BUTTON_CONTINUE, translation_1.translation.RUN_AS_SUDO_BUTTON_CLOSE], 1) === 1;
                if (shouldExitCentral) {
                    initializationResult.errorMessage = translation_1.translation.RUN_AS_SUDO_ERROR_MESSAGE;
                    return types_1.eInitializationValidationResult.aborted;
                }
            }
        }
        return types_1.eInitializationValidationResult.success;
    }
    static async checkOSTempFolder(initializationResult) {
        let hasTempDir = false;
        try {
            hasTempDir = !!osService_1.osService.osTempPath;
        }
        catch (e) {
            logger_1.logger.warn("ElectronMacInitializerValidator::checkOSTempFolder failed to get OS temp folder");
        }
        if (!hasTempDir) {
            let tempFolder = (process.env["TMPDIR"] || process.env["TEMP"] || process.env.PWD || osService_1.osService.appPath);
            logger_1.logger.warn("ElectronMacInitializerValidator::checkOSTempFolder os $TMPDIR was missing, will attempt to set now", tempFolder);
            process.env["TMPDIR"] = process.env["TEMP"] = tempFolder;
            try {
                hasTempDir = !!osService_1.osService.osTempPath;
            }
            catch (e) {
                logger_1.logger.error("ElectronMacInitializerValidator::checkOSTempFolder failed to set OS temp folder");
            }
        }
        if (!hasTempDir) {
            initializationResult.errorMessage = ElectronMacInitializerValidator.getOSTempDirPathMissingOrUnset();
            return types_1.eInitializationValidationResult.failedGeneric;
        }
        return types_1.eInitializationValidationResult.success;
    }
    async checkOSUserName(initializationResult) {
        let hasUserName = false;
        let userInfo = null;
        try {
            userInfo = osService_1.osService.userInfo;
            if (userInfo.username) {
                hasUserName = !!process.env.USER;
                if (!hasUserName) {
                    logger_1.logger.warn("ElectronMacInitializerValidator::checkOSUserName node userInfo had username, but $USER is missing");
                    process.env.USER = userInfo.username;
                }
            }
        }
        catch (e) {
            let parsedError = types_3.CentralError.parse(e);
            logger_1.logger.warn("ElectronMacInitializerValidator::checkOSUserName failed to get userInfo", parsedError);
        }
        if (!hasUserName) {
            logger_1.logger.warn("ElectronMacInitializerValidator::checkOSUserName missing $USER in the environment path");
            let username = "";
            try {
                username = await shellProcess_1.shellProcess.start("id -un");
            }
            catch (e) {
                let parsedError = types_3.CentralError.parse(e);
                logger_1.logger.warn("ElectronMacInitializerValidator::checkOSUserName failed to detect username", parsedError.message);
            }
            if (!!username) {
                logger_1.logger.info("ElectronMacInitializerValidator::checkOSUserName checked command line and username is ", username);
                process.env.USER = username;
                try {
                    userInfo = osService_1.osService.userInfo;
                    hasUserName = !!userInfo.username;
                }
                catch (e) {
                    logger_1.logger.warn("ElectronMacInitializerValidator::checkOSUserName failed to get userInfo after setting it in the process env");
                }
            }
            else {
                logger_1.logger.info("ElectronMacInitializerValidator::checkOSUserName reading value from OS returned empty string");
            }
        }
        if (!hasUserName || !userInfo) {
            initializationResult.errorMessage = ElectronMacInitializerValidator.getOSUsernameMissingOrUnset();
            return types_1.eInitializationValidationResult.failedGeneric;
        }
        let checkOSUserName = this.settings?.UserSettings?.advancedMode?.checkOSUsernameOnLaunch ?? true;
        if (checkOSUserName && !userInfo.homedir.endsWith(userInfo.username)) {
            logger_1.logger.warn("ElectronMacInitializerValidator::checkOSUserName username does not match homedir name");
            let shouldContinue = await (0, electronMainErrorCommon_1.showDialogWithButtons)((0, electronMainErrorCommon_1.getErrorDialogTitle)(), ElectronMacInitializerValidator.getRenamedUserMessage(), ["Close", "Continue"], 1) === 1;
            if (!shouldContinue) {
                logger_1.logger.warn("ElectronMacInitializerValidator::checkOSUserName username does not match homedir name, selected - Close");
                return types_1.eInitializationValidationResult.aborted;
            }
            else {
                logger_1.logger.critical("ElectronMacInitializerValidator::checkOSUserName username does not match homedir name, selected - Continue");
            }
        }
        return await this.validateUserName(userInfo.username);
    }
    static getRenamedUserMessage() {
        return `Please note your macOS account name is different than the name of your ‘home’ folder.

This can happen if you have changed your account name manually.

To avoid installation issues, it is highly recommended that you create a new macOS user account and launch ${appInformationService_1.appInformationService.name} again.`;
    }
    static getOSUsernameMissingOrUnset() {
        return `${appInformationService_1.appInformationService.name} cannot launch, as your macOS account name is not configured properly.

Possible Solutions:

1. Create new user account on your macOS.

2. Restore your system from an earlier backup.

3. Contact your machine administrator.`;
    }
    static getOSTempDirPathMissingOrUnset() {
        return `${appInformationService_1.appInformationService.name} cannot launch, as your macOS temporary directory cannot be detected or is not configured properly.

Possible Solutions:

1. Create new user account on your macOS.

2. Restore your system from an earlier backup.

3. Contact your machine administrator.`;
    }
}
exports.ElectronMacInitializerValidator = ElectronMacInitializerValidator;
