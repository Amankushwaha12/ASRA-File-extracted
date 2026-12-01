"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionRestoreProcess = void 0;
const types_1 = require("../services/centralProcesses/types");
const translation_1 = require("../services/translation/translation");
const eventHandler_1 = require("../services/async/eventHandler");
const types_2 = require("../services/async/types");
const common_1 = require("../services/centralProcesses/common");
const common_2 = require("./common");
const logger_1 = require("../services/log/logger");
const types_3 = require("../services/types");
const decorators_1 = require("../services/decorators/decorators");
const promiseFactory_1 = require("../services/async/promiseFactory");
const connection_1 = require("../services/network/connection");
const types_4 = require("../services/network/types");
const utils_1 = require("../services/utils");
const CHECK_PREVIOUS_LOGIN_PROGRESS = 5;
const LOGIN_PROGRESS = 50;
const UPDATE_DATA_PROGRESS = 90;
class SessionRestoreProcess {
    constructor(sessionData, loginBehaviour) {
        this.cancelMessage = translation_1.translation.RESTORE_SESSION_PROCESS__CANCEL__MESSAGE;
        this.failedMessage = translation_1.translation.RESTORE_SESSION_PROCESS__FAILED__MESSAGE;
        this.processMessage = translation_1.translation.RESTORE_SESSION_PROCESS__PROCESSING__MESSAGE;
        this.successMessage = translation_1.translation.RESTORE_SESSION_PROCESS__SUCCESS__MESSAGE;
        this.source = types_1.eCentralProcessSource.restoreSession;
        this.support = (0, common_1.createGenericUserInteractiveSupport)();
        this.sessionData = sessionData;
        this.loginBehaviour = loginBehaviour;
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
    }
    async perform() {
        let result = {
            success: true,
            title: this.successMessage,
            description: "",
            duration: 0
        };
        let offline = await connection_1.connection.getNetworkStatus() === types_4.eOnlineStatus.noNetwork;
        let started = new Date();
        try {
            this.onProgress.notify({
                status: types_2.eProgressStatus.running,
                title: this.processMessage,
                description: "",
                progress: CHECK_PREVIOUS_LOGIN_PROGRESS,
                canBeCancelled: types_2.eProgressCanBeCancelled.no
            });
            if (!this.sessionData.timeToken || offline) {
                this.sessionData.update(common_2.EMPTY_SESSION_DATA);
            }
            else {
                this.onProgress.notify({
                    status: types_2.eProgressStatus.running,
                    title: this.processMessage,
                    description: "",
                    progress: LOGIN_PROGRESS,
                    canBeCancelled: types_2.eProgressCanBeCancelled.no
                });
                let isLoggedInResult = await this.loginBehaviour.isLoggedIn(this.sessionData);
                logger_1.logger.info("SessionRestoreProcess::perform is logged in?", isLoggedInResult.loggedIn);
                this.sessionData.update(isLoggedInResult);
                this.onProgress.notify({
                    status: types_2.eProgressStatus.running,
                    title: this.processMessage,
                    description: "",
                    progress: UPDATE_DATA_PROGRESS,
                    canBeCancelled: types_2.eProgressCanBeCancelled.no
                });
            }
        }
        catch (e) {
            logger_1.logger.info("SessionRestoreProcess::perform failed to restore session", types_3.CentralError.parse(e));
            this.sessionData.update(common_2.EMPTY_SESSION_DATA);
        }
        result = { ...result, duration: (0, utils_1.getElapsedTime)(started) };
        this.onDone.notify(result);
        if (!offline) {
            this.sessionData.save();
        }
        return result;
    }
    validate() {
        return (0, promiseFactory_1.resolve)({
            status: types_1.eValidationStatus.success,
            issues: []
        });
    }
}
exports.SessionRestoreProcess = SessionRestoreProcess;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("SessionRestoreProcess::perform")
], SessionRestoreProcess.prototype, "perform", null);
