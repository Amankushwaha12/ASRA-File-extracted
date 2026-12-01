"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionRunProcessWithLoginToken = void 0;
const types_1 = require("../services/centralProcesses/types");
const types_2 = require("../services/types");
const logger_1 = require("../services/log/logger");
const utils_1 = require("../services/utils");
const osService_1 = require("../services/os/osService");
const INVALID_TOKEN_WAIT_MS = 250;
class SessionRunProcessWithLoginToken {
    constructor(sessionData, internalProcess, loginToken, loginBehaviour, updateLogin) {
        this.sessionData = sessionData;
        this.internalProcess = internalProcess;
        this.loginToken = loginToken;
        this.loginBehaviour = loginBehaviour;
        this.updateLogin = updateLogin;
    }
    async perform() {
        let result = {
            success: false,
            title: this.failedMessage,
            description: "",
            duration: 0
        };
        let started = new Date();
        let loginInfo = null;
        let validationResult = await this.internalProcess.validate();
        if (validationResult.status !== types_1.eValidationStatus.success) {
            logger_1.logger.warn(`${this.constructor.name}::perform validation failed`, types_1.eValidationStatus[validationResult.status], ...validationResult.issues);
            result = { ...result, description: validationResult?.issues.join(osService_1.osService.newLineSeparator) };
            return result;
        }
        try {
            loginInfo = await this.loginBehaviour.loginFromToken(this.loginToken);
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::perform failed to login with given token`);
            result = { ...result, error: parsedError };
        }
        if (!loginInfo || !loginInfo.success || !loginInfo.sessionData || !loginInfo.userDetails) {
            logger_1.logger.warn(`${this.constructor.name}::perform loginToken was invalid, expired or could not be verified`);
            await (0, utils_1.sleep)(INVALID_TOKEN_WAIT_MS);
            result = { ...result, description: loginInfo?.errorMessage ?? result.description };
        }
        else {
            try {
                await this.updateLogin(loginInfo.sessionData, loginInfo.userDetails);
                result = await this.internalProcess.perform();
            }
            catch (e) {
                let parsedError = types_2.CentralError.parse(e);
                logger_1.logger.error(`${this.constructor.name}::perform failed executing internal process`);
                result = { ...result, error: parsedError };
            }
        }
        this.onDone.notify(result);
        return { ...result, duration: (0, utils_1.getElapsedTime)(started) };
    }
    validate() {
        return this.internalProcess.validate();
    }
    get cancelMessage() {
        return this.internalProcess.cancelMessage;
    }
    get failedMessage() {
        return this.internalProcess.failedMessage;
    }
    get onCancelRequest() {
        return this.internalProcess.onCancelRequest;
    }
    get onDone() {
        return this.internalProcess.onDone;
    }
    get onProgress() {
        return this.internalProcess.onProgress;
    }
    get processMessage() {
        return this.internalProcess.processMessage;
    }
    get source() {
        return this.internalProcess.source;
    }
    get successMessage() {
        return this.internalProcess.successMessage;
    }
    get support() {
        return this.internalProcess.support;
    }
}
exports.SessionRunProcessWithLoginToken = SessionRunProcessWithLoginToken;
