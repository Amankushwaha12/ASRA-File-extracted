"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.centralErrorCode = void 0;
const translation_1 = require("../translation/translation");
const logger_1 = require("../log/logger");
const devicesService_1 = require("../devices/devicesService");
const osService_1 = require("../os/osService");
class CentralErrorCodes {
    static logAndReturnErrorCode(data) {
        let result = {
            cause: "Unknown cause", code: "Unknown code",
            userText: translation_1.translation.INSTALLATION__AN_UNRECOGNIZED_ERROR__ASSISTANCE_MESSAGE,
            ...data
        };
        logger_1.logger.error("CentralErrorCodes::logAndReturnErrorCode", result.cause, result.code, result.userText);
        return result;
    }
    get OTHER_USER_LICENSE_WAS_SELECTED_TO_ACTIVATE() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: "Selected a license to activate that license don't belong to the current user"
        });
    }
    get OTHER_USER_LICENSE_WAS_SELECTED_TO_RECOVER() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: "Selected a license to recover that license don't belong to the current user"
        });
    }
    get DEVICES_TAB_GO_WAS_CLICKED_WITH_NO_LICENSES() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: "Device tab, go was clicked with no licenses"
        });
    }
    get DEVICES_TAB_GO_WAS_CLICKED_WITH_NO_TARGET_DEVICE() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: "Device tab, go was clicked with no target device"
        });
    }
    get TRYING_TO_RECOVER_A_NON_RECOVERABLE_LICENSE() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: "A recovery device was selected but also some licenses are not recoverable",
            userText: translation_1.translation.DEVICES__RECOVER__THIS_LICENSE_CANT_BE_RECOVERED
        });
    }
    get OFFLINE_INSTALLER_CREATE_INSTALLER_NO_MAIN_DEVICE() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: `Offline installer's go was clicked with no main device. when creating installer
This is probably due to previous error in the WLE,	
Connected devices are [${devicesService_1.devicesService.physicalDevices.map(d => d.id).join(",")}]`
        });
    }
    get OFFLINE_INSTALLER_INSTALL_FROM_SOURCE_NO_MAIN_DEVICE() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: `Offline installer's go was clicked with no main device. when installing from a folder
This is probably due to previous error in the WLE,	
Connected devices are [${devicesService_1.devicesService.physicalDevices.map(d => d.id).join(",")}]`
        });
    }
    get OFFLINE_INSTALLER_NO_ACTIVE_INSTALLER() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: "Offline installer's go was clicked with no active installer",
            userText: translation_1.translation.OFFLINE_INSTALLER__PLEASE_SELECT_AN_OFFLINE_INSTALLER
        });
    }
    get OFFLINE_INSTALLER_NO_PRODUCTS() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: `Offline installer's go was clicked with no selected products`
        });
    }
    get OFFLINE_INSTALLER_NO_INSTALL_TYPE() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: `Offline installer's go was clicked with no install type`
        });
    }
    get OFFLINE_INSTALLER_INVALID_PATH() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: "Offline installer target path is invalid",
            userText: translation_1.translation.OFFLINE_INSTALLER__PLEASE_SELECT_ANOTHER_PATH
        });
    }
    get ONLINE_NO_PRODUCTS() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: `Online go was clicked with no selected products`
        });
    }
    get ONLINE_CREATE_INSTALLER_DEAD_CODE() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: `Online go was clicked with for create installer, this is a dead code`
        });
    }
    get ONLINE_MANAGE_LICENSES_NO_TARGET_DEVICE() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: `Online go was clicked with for manage licenses and no device was selected`
        });
    }
    get GENERAL_USER_NAME_CONTAINS_NON_ENGLISH_CHARACTERS() {
        return CentralErrorCodes.logAndReturnErrorCode({
            cause: `User Name contains one or more non-english characters`,
            userText: `Waves Central has detected that your ${osService_1.osService.osName} account name contains non-English characters. This may prevent Central from working as expected.\n` +
                `In case you’re encountering any issues, please create a new ${osService_1.osService.osName} Administrator account named in English characters only.\n` +
                'After using Waves Central on this new account, you can go back to your original account to use the products.\n\n' +
                'For further assistance, contact Waves Tech Support.'
        });
    }
}
exports.centralErrorCode = new CentralErrorCodes();
