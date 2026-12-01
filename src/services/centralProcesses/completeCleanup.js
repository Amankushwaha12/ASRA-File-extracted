"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompleteCleanup = void 0;
const InstlWrapper_1 = require("../instl/InstlWrapper");
const translation_1 = require("../translation/translation");
const baseCentralSimpleProcess_1 = require("./baseCentralSimpleProcess");
class CompleteCleanup extends baseCentralSimpleProcess_1.BaseCentralSimpleProcess {
    constructor(sessionData, source, validators) {
        super(sessionData, source, validators);
        this.failedMessage = translation_1.translation.PROGRESS__COMPLETE_CLEANUP__FAILED_TITLE;
        this.processMessage = translation_1.translation.PROGRESS__COMPLETE_CLEANUP__EXECUTION_TITLE;
        this.successMessage = translation_1.translation.PROGRESS__COMPLETE_CLEANUP__DONE_TITLE;
        this.cancelMessage = translation_1.translation.PROGRESS__COMPLETE_CLEANUP__CANCEL_TITLE;
    }
    doPerform() {
        return InstlWrapper_1.instlWrapper.runCompleteCleanup(this);
    }
}
exports.CompleteCleanup = CompleteCleanup;
