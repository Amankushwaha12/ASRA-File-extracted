"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DummyProcess = void 0;
const types_1 = require("./types");
const types_2 = require("../async/types");
const eventHandler_1 = require("../async/eventHandler");
const common_1 = require("./common");
const utils_1 = require("../utils");
const promiseFactory_1 = require("../async/promiseFactory");
const types_3 = require("../types");
const translation_1 = require("../translation/translation");
class DummyProcess {
    constructor(sessionData, source, action, processMessage, successMessage, failMessage) {
        this.cancelMessage = translation_1.translation.PROGRESS__CANCEL_TITLE;
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
        this.support = (0, common_1.createGenericUserInteractiveSupport)();
        this.sessionData = sessionData;
        this.source = source;
        this.action = action;
        this.processMessage = processMessage;
        this.successMessage = successMessage;
        this.failedMessage = failMessage;
    }
    async perform() {
        let result = {
            success: true, title: this.successMessage, description: this.successMessage, duration: 0
        };
        let started = new Date();
        try {
            this.onProgress.notify({ progress: 0, description: this.processMessage, title: this.processMessage, status: types_2.eProgressStatus.running });
            await this.action();
        }
        catch (e) {
            result = { ...result, success: false, error: types_3.CentralError.parse(e), title: this.failedMessage };
        }
        finally {
            result = { ...result, duration: (0, utils_1.getElapsedTime)(started) };
            this.onDone.notify(result);
        }
        return result;
    }
    validate() {
        return (0, promiseFactory_1.resolve)({ status: types_1.eValidationStatus.success, issues: [] });
    }
}
exports.DummyProcess = DummyProcess;
