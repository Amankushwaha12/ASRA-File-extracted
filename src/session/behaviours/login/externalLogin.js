"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExternalLogin = void 0;
const types_1 = require("../../types");
const sessionManagerLogin_1 = require("./sessionManagerLogin");
const logger_1 = require("../../../services/log/logger");
const types_2 = require("../../../services/types");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
const openExternal_1 = require("../../../services/externalProcess/openExternal");
const utils_1 = require("../../../services/utils");
const connection_1 = require("../../../services/network/connection");
const appInformationService_1 = require("../../../services/appInformation/appInformationService");
const common_1 = require("../../../services/version/common");
const translation_1 = require("../../../services/translation/translation");
const centralRemoteConfiguration_1 = require("../../../services/configuration/remote/centralRemoteConfiguration");
const osService_1 = require("../../../services/os/osService");
const common_2 = require("./common");
const promiseFactory_1 = require("../../../services/async/promiseFactory");
const protocolURL_1 = require("../../../services/protocolURI/protocolURL");
const eventHandler_1 = require("../../../services/async/eventHandler");
const common_3 = require("../../../services/protocolURI/common");
const cryptoService_1 = require("../../../services/crypto/cryptoService");
const session_1 = require("../../session");
const userSettings_1 = require("../../../services/configuration/user/userSettings");
const types_3 = require("../../../services/configuration/user/types");
const WAIT_TIME_IN_MS = 15 * 1000;
class ExternalLogin extends sessionManagerLogin_1.SessionManagerLogin {
    constructor(getUserDetailsBehaviour) {
        super();
        this.currentToken = null;
        this.onProgress = new eventHandler_1.EventHandler();
        this.getUserDetailsBehaviour = getUserDetailsBehaviour;
        (0, utils_1.globalize)(this);
    }
    static generateToken(timeout) {
        let id = cryptoService_1.cryptoService.uuid(), ts = (0, utils_1.getTimeStamp)(), mac = (this.sMacAddress ||= (0, common_2.getMacAddress)()), appCode = centralSettings_1.centralSettings.appCode, ver = (0, common_1.versionMajorMinorFixToString)(appInformationService_1.appInformationService.version);
        let tokenBase = `${id},${mac},${ts},${appCode},${ver}`;
        if (timeout) {
            tokenBase = `${tokenBase},${timeout}`;
        }
        return osService_1.osService.toBase64(tokenBase);
    }
    static destructToken(token) {
        let [id, mac, ts, appCode, version, timeout, ...others] = osService_1.osService.fromBase64(token).split(",");
        return [id, mac, Number.parseInt(ts), appCode, version, timeout, ...others];
    }
    async waitOrListenToCallback(token) {
        let listenerID = 0;
        let result = { result: common_2.eWaitResult.timeout };
        return await (0, promiseFactory_1.first)([(0, utils_1.sleep)(WAIT_TIME_IN_MS).then(() => result),
            new Promise((resolve) => {
                listenerID = protocolURL_1.protocolURL.onOpenProtocolURL.subscribe(uri => {
                    if (!(0, common_3.hasPath)(uri, "login")) {
                        return;
                    }
                    let searchParams = uri.searchParams;
                    if ((0, common_3.hasPath)(uri, "error")) {
                        result = { result: common_2.eWaitResult.error };
                        if (searchParams.has("errorMessage")) {
                            let errorMessage = searchParams.get("errorMessage");
                            logger_1.logger.error("ExternalLogin::waitOrListenToCallback failed", errorMessage);
                            result = { ...result, errorMessage };
                        }
                        if (!result.errorMessage) {
                            result = { ...result, errorMessage: translation_1.translation.LOGIN__ERROR_WHILE_LOG_IN_THE_BROWSER__MESSAGE };
                        }
                        this.onProgress.notify({ progress: types_1.eTokenBaseLoginProgress.failed, errorMessage: result.errorMessage });
                        resolve(result);
                    }
                    else if ((0, common_3.hasPath)(uri, "success")) {
                        result = { result: common_2.eWaitResult.success };
                        if (!searchParams.has("loginToken")) {
                            logger_1.logger.warn("ExternalLogin::waitOrListenToCallback login success was called without a token");
                        }
                        else if (searchParams.get("loginToken") !== token) {
                            logger_1.logger.warn("ExternalLogin::waitOrListenToCallback login success but expected token to be", token, "got", searchParams.get("loginToken"));
                        }
                        this.onProgress.notify({ progress: types_1.eTokenBaseLoginProgress.tokenReceived });
                        resolve(result);
                    }
                });
            })
        ]).finally(() => listenerID && protocolURL_1.protocolURL.onOpenProtocolURL.unsubscribeByID(listenerID));
    }
    login(_) {
        let token = this.currentToken = ExternalLogin.generateToken();
        let current = (new Date()).valueOf();
        let max = current + (centralRemoteConfiguration_1.centralRemoteConfiguration.externalLoginTimeout * 60 * 1000);
        let pointerToReject = null;
        this.onProgress.notify({ progress: types_1.eTokenBaseLoginProgress.pending });
        let result = new Promise((async (resolve, reject) => {
            pointerToReject = reject;
            try {
                await this.openBrowser();
            }
            catch (e) {
                let parsedError = types_2.CentralError.parse(e);
                logger_1.logger.error(`${this.constructor.name}::login an error has occurred when launching the browser`, token, parsedError.message);
                return reject(translation_1.translation.LOGIN__ERROR__PLEASE_CHECK_YOU_HAVE_AN_INTERNET_CONNECTION);
            }
            while (current <= max && token) {
                let waitResult = await this.waitOrListenToCallback(token);
                if (waitResult.result === common_2.eWaitResult.error) {
                    return reject(waitResult.errorMessage ?? translation_1.translation.LOGIN__ERROR_WHILE_LOG_IN_THE_BROWSER__MESSAGE);
                }
                if (!token) {
                    break;
                }
                try {
                    let checkTokenResponse = await ExternalLogin.checkToken(token);
                    if (!token) {
                        break;
                    }
                    let loginResponse = await this.tryLoginWithCheckTokenResponse(checkTokenResponse, true);
                    if (loginResponse !== null) {
                        return resolve(loginResponse);
                    }
                }
                catch (e) {
                    logger_1.logger.error("ExternalLogin::login an error has occurred while waiting for the login to complete", token, types_2.CentralError.parse(e).message);
                }
                current = (new Date()).valueOf();
            }
            if (!token) {
                return;
            }
            let errorMessage = translation_1.translation.LOGIN__TIMEOUT__MESSAGE;
            this.onProgress.notify({ progress: types_1.eTokenBaseLoginProgress.failed, errorMessage });
            return reject(errorMessage);
        })).finally(() => this.currentToken = null);
        result.cancel = () => {
            token = "";
            pointerToReject?.(translation_1.translation.LOGIN__ABORTED__MESSAGE);
        };
        return result;
    }
    static checkToken(token) {
        let loginRequest = {
            ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version),
            AppCode: centralSettings_1.centralSettings.appCode,
            LoginToken: token
        };
        return connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.authenticateLoginTokenUri, loginRequest);
    }
    getTokenBasedUrl() {
        return this.currentToken ? `${centralRemoteConfiguration_1.centralRemoteConfiguration.externalLoginUrl}/?loginToken=${this.currentToken}` : this.currentToken;
    }
    async openBrowser() {
        let url = this.getTokenBasedUrl();
        if (!url) {
            throw "No login token generated";
        }
        await openExternal_1.openExternal.open(url);
    }
    async loginFromToken(loginToken) {
        let result = {
            success: false,
            sessionData: null,
            userDetails: null,
            persist: false,
            errorMessage: ""
        };
        if (this.isTokenExpired(loginToken)) {
            logger_1.logger.error(`${this.constructor.name}::loginFromToken token expired ${loginToken}`);
            result = {
                ...result,
                errorMessage: translation_1.translation.LOGIN__TOKEN_EXPIRED__ERROR_MESSAGE,
                description: translation_1.translation.LOGIN__TOKEN_EXPIRED__ERROR_DESCRIPTION
            };
        }
        else {
            try {
                let checkTokenResponse = await ExternalLogin.checkToken(loginToken);
                result = (await this.tryLoginWithCheckTokenResponse(checkTokenResponse, true)) ?? result;
            }
            catch (e) {
                let parsedError = types_2.CentralError.parse(e);
                logger_1.logger.error(`${this.constructor.name}::loginFromToken failed to login with given token`, loginToken, parsedError.message);
                result = { ...result, errorMessage: translation_1.translation.LOGIN__INVALID_TOKEN__ERROR_MESSAGE };
            }
        }
        return result;
    }
    async tryLoginWithCheckTokenResponse(checkTokenResponse, reportProgress) {
        let result = null;
        if (!checkTokenResponse.Error || !checkTokenResponse.Error.ErrorCode || common_2.VALID_RESPONSE_CODES.includes(checkTokenResponse.Error.ErrorCode)) {
            let sessionData = {
                username: "", userGuid: checkTokenResponse.UserGuid, loggedIn: true, timeToken: checkTokenResponse.SessionToken
            };
            reportProgress && this.onProgress.notify({ progress: types_1.eTokenBaseLoginProgress.tokenVerified });
            let userDetails = await this.getUserDetailsBehaviour.getUserDetails(sessionData);
            reportProgress && this.onProgress.notify({ progress: types_1.eTokenBaseLoginProgress.completed });
            result = {
                success: true,
                sessionData: { ...sessionData, username: userDetails.username },
                userDetails,
                persist: checkTokenResponse.RememberMe,
                errorMessage: ""
            };
        }
        return result;
    }
    isTokenExpired(token) {
        let result = true;
        let parts = ExternalLogin.destructToken(token);
        let ts = parts?.[2];
        let timeout = parseInt(parts?.[5], 10) ?? centralRemoteConfiguration_1.centralRemoteConfiguration.externalLoginTimeout * 60 * 1000;
        if (ts) {
            let diff = (new Date()).valueOf() - ts * 1000;
            result = diff < 0 || diff > (timeout || Number.MAX_SAFE_INTEGER);
        }
        return result;
    }
    async shareToken(sessionToken) {
        let timeout = userSettings_1.userSettings.adminMode.linkTimeout.value * userSettings_1.userSettings.adminMode.linkTimeout.units;
        let generatedToken = ExternalLogin.generateToken(timeout || types_3.ADMIN_LINK_NO_TIMEOUT);
        let request = {
            LoginToken: generatedToken,
            SessionToken: sessionToken,
            UserGuid: session_1.session.currentUserGuid,
            AppCode: centralSettings_1.centralSettings.appCode,
            TargetAppCode: centralSettings_1.centralSettings.appCode
        };
        try {
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.shareUserLoginUri, request);
            if (response.Error && response.Error.ErrorCode && !common_2.VALID_RESPONSE_CODES.includes(response.Error.ErrorCode)) {
                logger_1.logger.warn("Failed to share token", response.Error.ErrorCode, response.Error.ErrorDescription);
                return "";
            }
        }
        catch (e) {
            logger_1.logger.warn(`${this.constructor.name}::shareToken failed to share token`, e);
            return "";
        }
        return generatedToken;
    }
}
exports.ExternalLogin = ExternalLogin;
