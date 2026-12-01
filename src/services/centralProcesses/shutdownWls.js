"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShutdownWls = void 0;
const InstlWrapper_1 = require("../instl/InstlWrapper");
const translation_1 = require("../translation/translation");
const baseCentralSimpleProcess_1 = require("./baseCentralSimpleProcess");
class ShutdownWls extends baseCentralSimpleProcess_1.BaseCentralSimpleProcess {
    constructor(sessionData, source, validators) {
        super(sessionData, source, validators);
        this.failedMessage = translation_1.translation.PROGRESS__INSTALLATION_FAILED_TITLE;
        this.processMessage = translation_1.translation.PROGRESS__SHUTDOWN_WLS__EXECUTION_TITLE;
        this.successMessage = translation_1.translation.PROGRESS__INSTALLING_DONE_TITLE;
        this.cancelMessage = translation_1.translation.PROGRESS__INSTALLING_CANCEL_TITLE;
    }
    async doPerform() {
        return InstlWrapper_1.instlWrapper.shutdownWls(this);
    }
}
exports.ShutdownWls = ShutdownWls;
