"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcessWithRetry = void 0;
const types_1 = require("./types");
const types_2 = require("../async/types");
const logger_1 = require("../log/logger");
const types_3 = require("../types");
const eventHandler_1 = require("../async/eventHandler");
const utils_1 = require("../utils");
const permissionFixer_1 = require("./permissionFixer");
const userSettings_1 = require("../configuration/user/userSettings");
const centralSettings_1 = require("../configuration/central/centralSettings");
const InstlWrapper_1 = require("../instl/InstlWrapper");
const translation_1 = require("../translation/translation");
const common_1 = require("../progress/common");
const IS_RETRY = "isRetry";
const WAIT_BEFORE_REMOVE = 150;
class ProcessWithRetry {
    constructor(internalProc) {
        this.internalProc = internalProc;
        this.onProgress = new eventHandler_1.EventHandler();
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
        this.done = false;
        this.isRetry = false;
        this.iconProgressBar = !!internalProc.iconProgressBar;
        this.onCancelRequest.subscribe(data => {
            !this.done && this.internalProc.onCancelRequest.notify(data);
            this.done = true;
        });
        this.internalProc.onDone.subscribe(data => {
            if (this.isRetry || data.success) {
                this.onDone.notify(data);
            }
        });
        this.internalProc.onProgress.subscribe(data => {
            this.onProgress.notify(data);
        });
    }
    async perform() {
        let start = new Date();
        let permissionFixerAttempted = false;
        try {
            let res = await this.internalProc.perform();
            if (!res.success && userSettings_1.userSettings.permissionFixer.lastRunVersion < centralSettings_1.centralSettings.permissionFixerVersion) {
                logger_1.logger.warn(`${this.constructor.name}:: failed at the first process, retrying...`);
                this.onProgress.notify({
                    progress: common_1.INDECISIVE_PROGRESS,
                    title: res.title || this.internalProc.failedMessage,
                    description: permissionFixer_1.PermissionFixer.getFailureDescription(res.description),
                    addendum: translation_1.translation.PROGRESS__PERMISSION_FIXER__EXECUTION_ADDENDUM,
                    status: types_2.eProgressStatus.running,
                    canBeCancelled: types_2.eProgressCanBeCancelled.no
                });
                InstlWrapper_1.instlWrapper.customErrorParams.set(IS_RETRY, "true");
                let permissionFixer = new permissionFixer_1.PermissionFixer({
                    userGuid: "", username: "", loggedIn: false, timeToken: ""
                }, types_1.eCentralProcessSource.validation, []);
                let validationRes = await permissionFixer.perform();
                logger_1.logger.info(`${this.constructor.name}:: finished run in ProcessWithRetry`, validationRes);
                if (validationRes.success) {
                    this.isRetry = true;
                    res = await this.internalProc.perform();
                }
            }
            return res;
        }
        catch (e) {
            let parsedError = types_3.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::perform failed`, parsedError);
            return {
                title: this.internalProc.failedMessage,
                description: permissionFixerAttempted ? permissionFixer_1.PermissionFixer.getFailureDescription(parsedError.message) : parsedError.message,
                success: false,
                duration: (0, utils_1.getElapsedTime)(start),
                isRetry: true
            };
        }
        finally {
            if (InstlWrapper_1.instlWrapper.customErrorParams.has(IS_RETRY)) {
                await (0, utils_1.sleep)(WAIT_BEFORE_REMOVE);
                InstlWrapper_1.instlWrapper.customErrorParams.delete(IS_RETRY);
            }
        }
    }
    async validate() {
        return this.internalProc.validate();
    }
    get sessionData() {
        return this.internalProc.sessionData;
    }
    get source() {
        return this.internalProc.source;
    }
    get successMessage() {
        return this.internalProc.successMessage;
    }
    get cancelMessage() {
        return this.internalProc.cancelMessage;
    }
    get failedMessage() {
        return this.internalProc.failedMessage;
    }
    get processMessage() {
        return this.internalProc.processMessage;
    }
    get addendumMessage() {
        return this.internalProc.addendumMessage;
    }
    get support() {
        return this.internalProc.support;
    }
}
exports.ProcessWithRetry = ProcessWithRetry;
