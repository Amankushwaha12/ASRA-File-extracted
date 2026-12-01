"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eWaitResult = exports.getMacAddress = exports.getSessionManagerErrorMessage = exports.VALID_RESPONSE_CODES = exports.eSessionManagerErrorCodes = exports.EMPTY_MAC_ADDRESS = void 0;
const translation_1 = require("../../../services/translation/translation");
const session_1 = require("../../session");
const os_1 = require("os");
const logger_1 = require("../../../services/log/logger");
const types_1 = require("../../../services/types");
exports.EMPTY_MAC_ADDRESS = "00:00:00:00:00:00";
var eSessionManagerErrorCodes;
(function (eSessionManagerErrorCodes) {
    eSessionManagerErrorCodes[eSessionManagerErrorCodes["OK"] = 0] = "OK";
    eSessionManagerErrorCodes[eSessionManagerErrorCodes["LoginFailed"] = -1] = "LoginFailed";
    eSessionManagerErrorCodes[eSessionManagerErrorCodes["SessionIsAlreadyExists"] = -2] = "SessionIsAlreadyExists";
    eSessionManagerErrorCodes[eSessionManagerErrorCodes["SessionDoesNotExists"] = -3] = "SessionDoesNotExists";
    eSessionManagerErrorCodes[eSessionManagerErrorCodes["SessionUserHostMismatch"] = -4] = "SessionUserHostMismatch";
    eSessionManagerErrorCodes[eSessionManagerErrorCodes["SessionExpired"] = -5] = "SessionExpired";
    eSessionManagerErrorCodes[eSessionManagerErrorCodes["RequestAppCodeIsWrong"] = -6] = "RequestAppCodeIsWrong";
    eSessionManagerErrorCodes[eSessionManagerErrorCodes["UserInfoHasBeenChanged"] = -7] = "UserInfoHasBeenChanged";
    eSessionManagerErrorCodes[eSessionManagerErrorCodes["GeneralErrorCode"] = -12] = "GeneralErrorCode";
    eSessionManagerErrorCodes[eSessionManagerErrorCodes["VisibleChallengeRequired"] = -14] = "VisibleChallengeRequired";
    eSessionManagerErrorCodes[eSessionManagerErrorCodes["SystemError"] = -99] = "SystemError";
})(eSessionManagerErrorCodes || (exports.eSessionManagerErrorCodes = eSessionManagerErrorCodes = {}));
exports.VALID_RESPONSE_CODES = [eSessionManagerErrorCodes.OK, eSessionManagerErrorCodes.SessionIsAlreadyExists];
function getSessionManagerErrorMessage(loginResponse) {
    if (loginResponse.Error.ErrorCode === eSessionManagerErrorCodes.RequestAppCodeIsWrong) {
        return translation_1.translation.WELCOME_AND_LOGIN__SERVER_HAS_RESPONDED_WITH_AN_ERROR_THIS_MAY_INDICATE_ISSUE_WITH_CENTRAL;
    }
    else if (loginResponse.Error.ErrorCode === eSessionManagerErrorCodes.SystemError) {
        return translation_1.translation.WELCOME_AND_LOGIN__SERVER_HAS_RESPONDED_WITH_AN_ERROR_PLEASE_TRY_AGAIN_LATER;
    }
    else if (loginResponse.Error.ErrorCode === eSessionManagerErrorCodes.LoginFailed) {
        let prefix = loginResponse.Error.ErrorDescription ? `${loginResponse.Error.ErrorDescription},` : "";
        return `${prefix} ${translation_1.translation.WELCOME_AND_LOGIN__PLEASE_CHECK_YOUR_USERNAME_AND_PASSWORD_AND_TRY_AGAIN}`;
    }
    else if (loginResponse.Error.ErrorCode === eSessionManagerErrorCodes.GeneralErrorCode) {
        return translation_1.translation.WELCOME_AND_LOGIN__GENERAL_ERROR_MESSAGE;
    }
    else if (loginResponse.Error.ErrorCode === eSessionManagerErrorCodes.VisibleChallengeRequired) {
        return translation_1.translation.WELCOME_AND_LOGIN__PLEASE_RESOLVE_CHALLENGE__MESSAGE;
    }
    else if (loginResponse.Error.ErrorDescription) {
        return loginResponse.Error.ErrorDescription;
    }
    else if (loginResponse.hasOwnProperty("toString")) {
        return loginResponse.toString();
    }
    else {
        return translation_1.translation.WELCOME_AND_LOGIN__SERVER_HAS_RESPONDED_WITH_AN_ERROR_PLEASE_TRY_AGAIN_LATER;
    }
}
exports.getSessionManagerErrorMessage = getSessionManagerErrorMessage;
function getMacAddress() {
    let result = "";
    try {
        let device = session_1.session.mainDevice;
        if (!!device?.id) {
            result = device.id?.match(/.{2}/g)?.join(":") ?? "";
        }
        if (!result) {
            let ni = (0, os_1.networkInterfaces)();
            for (let key in ni) {
                result = ni[key]?.find(adapter => adapter.mac !== exports.EMPTY_MAC_ADDRESS)?.mac ?? "";
                if (!!result) {
                    break;
                }
            }
        }
    }
    catch (e) {
        logger_1.logger.error("ExternalLogin::getMacAddress could not get mac address", types_1.CentralError.parse(e).message);
    }
    return result || exports.EMPTY_MAC_ADDRESS;
}
exports.getMacAddress = getMacAddress;
var eWaitResult;
(function (eWaitResult) {
    eWaitResult[eWaitResult["timeout"] = 0] = "timeout";
    eWaitResult[eWaitResult["success"] = 1] = "success";
    eWaitResult[eWaitResult["error"] = 2] = "error";
})(eWaitResult || (exports.eWaitResult = eWaitResult = {}));
