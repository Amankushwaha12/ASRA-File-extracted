"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.autoUpdate = void 0;
const types_1 = require("../async/types");
const eventHandler_1 = require("../async/eventHandler");
const translation_1 = require("../translation/translation");
const common_1 = require("../centralProcesses/common");
const utils_1 = require("../utils");
class AutoUpdate {
    constructor() {
        this._lastCheckUpdateResult = null;
        this.started = null;
        this.onDone = new eventHandler_1.EventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
        this.onCancelRequest = new eventHandler_1.EventHandler();
    }
    init(updateBehaviour) {
        this.updateBehaviour = updateBehaviour;
        this.subscribeToAutoupdateProgress();
    }
    get cancelMessage() {
        return translation_1.translation.AUTO_UPDATE__FAILED__TITLE;
    }
    subscribeToAutoupdateProgress() {
        this.autoupdateProgressListenerID ||= this.updateBehaviour.onUpdateProgress.subscribe(ea => {
            let done = [types_1.eProgressStatus.fail, types_1.eProgressStatus.success, types_1.eProgressStatus.cancelled].includes(ea.status);
            if (done) {
                this.onDone.notify({
                    success: ea.status !== types_1.eProgressStatus.fail,
                    title: ea.title,
                    description: ea.description,
                    duration: this.started ? (0, utils_1.getElapsedTime)(this.started) : 0,
                    cancelled: ea.status === types_1.eProgressStatus.cancelled,
                });
                this.autoupdateProgressListenerID && this.updateBehaviour.onUpdateProgress.unsubscribeByID(this.autoupdateProgressListenerID);
                this.autoupdateProgressListenerID = 0;
                this.started = null;
            }
            else {
                this.onProgress.notify(ea);
            }
        });
    }
    get lastCheckUpdateResult() {
        return this._lastCheckUpdateResult;
    }
    ;
    async checkForUpdate(options) {
        if (!this._lastCheckUpdateResult) {
            this.subscribeToAutoupdateProgress();
            this.started = new Date();
            this._lastCheckUpdateResult = await this.updateBehaviour.checkForUpdate(options);
        }
        return this._lastCheckUpdateResult;
    }
    get support() {
        return (0, common_1.createGenericUserInteractiveSupport)();
    }
    async cancelUpdate() {
        let options = {
            shouldCancelUpdate: true
        };
        let res = await this.updateBehaviour.cancelUpdate(options);
        return res.result;
    }
}
exports.autoUpdate = new AutoUpdate();
