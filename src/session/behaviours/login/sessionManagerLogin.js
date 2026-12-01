"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionManagerLogin = void 0;
const connection_1 = require("../../../services/network/connection");
const appInformationService_1 = require("../../../services/appInformation/appInformationService");
const logger_1 = require("../../../services/log/logger");
const common_1 = require("../../common");
const types_1 = require("../../../services/types");
const translation_1 = require("../../../services/translation/translation");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
const centralRemoteConfiguration_1 = require("../../../services/configuration/remote/centralRemoteConfiguration");
const common_2 = require("../../../services/version/common");
const common_3 = require("./common");
class SessionManagerLogin {
    static sessionDataToSessionManagerRequest(sessionData) {
        return {
            UserGuid: sessionData.userGuid,
            SessionToken: sessionData.timeToken,
            AppCode: centralSettings_1.centralSettings.appCode,
            ClientAppVersion: (0, common_2.versionToString)(appInformationService_1.appInformationService.version)
        };
    }
    async login(request) {
        let result = {
            success: false,
            errorMessage: translation_1.translation.WELCOME_AND_LOGIN__AN_ERROR_HAS_OCCURRED_BEFORE_LOGIN_WAS_STARTED,
            persist: true,
            userDetails: null,
            sessionData: null
        };
        let loginRequest = {
            LoginName: request.username,
            Password: request.password,
            ClientAppVersion: (0, common_2.versionToString)(appInformationService_1.appInformationService.version),
            AppCode: centralSettings_1.centralSettings.appCode
        };
        try {
            let loginResponse = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.loginUri, loginRequest);
            if (!loginResponse.Error || !loginResponse.Error.ErrorCode || common_3.VALID_RESPONSE_CODES.includes(loginResponse.Error.ErrorCode)) {
                result = {
                    ...result, success: true,
                    errorMessage: "",
                    sessionData: {
                        username: request.username,
                        userGuid: loginResponse.UserGuid,
                        timeToken: loginResponse.SessionToken,
                        loggedIn: true
                    },
                    userDetails: null
                };
            }
            else {
                let errorMessage;
                errorMessage = (0, common_3.getSessionManagerErrorMessage)(loginResponse);
                result = { ...result, errorMessage: errorMessage };
            }
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.error("SessionManagerLogin::login failed", parsedError);
            result = { ...result, errorMessage: parsedError.message };
        }
        return result;
    }
    async logout(sessionData) {
        try {
            let logoutRequest = SessionManagerLogin.sessionDataToSessionManagerRequest(sessionData);
            connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.logoutUri, logoutRequest).catch(e => {
                logger_1.logger.warn("SessionManagerLogin::logout failed", types_1.CentralError.parse(e));
            });
        }
        catch (e) {
            logger_1.logger.warn("SessionManagerLogin::logout failed", types_1.CentralError.parse(e));
        }
        return Promise.resolve({ ...common_1.EMPTY_SESSION_DATA });
    }
    async isLoggedIn(sessionData) {
        let result = {
            loggedIn: false,
            userGuid: sessionData.userGuid,
            timeToken: "",
            username: sessionData.username
        };
        try {
            if (!sessionData.loggedIn || !sessionData.userGuid || !sessionData.timeToken || !sessionData.username) {
            }
            else {
                let isLoggedInRequest = {
                    ...SessionManagerLogin.sessionDataToSessionManagerRequest(sessionData),
                    Extend: true
                };
                let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.renewTokenUri, isLoggedInRequest);
                if (!response.Error || !response.Error.ErrorCode ||
                    [common_3.eSessionManagerErrorCodes.OK].includes(response.Error.ErrorCode)) {
                    result = {
                        username: sessionData.username,
                        timeToken: response.SessionToken,
                        userGuid: response.UserGuid,
                        loggedIn: true
                    };
                }
                else {
                    logger_1.logger.error("SessionManagerLogin::isLoggedIn failed", types_1.CentralError.parse(response));
                    result = { ...common_1.EMPTY_SESSION_DATA };
                }
            }
        }
        catch (e) {
            logger_1.logger.error("SessionManagerLogin::logout failed", types_1.CentralError.parse(e));
        }
        return result;
    }
}
exports.SessionManagerLogin = SessionManagerLogin;
