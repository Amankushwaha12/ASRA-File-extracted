"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnloadRunningProcesses = void 0;
const InstlWrapper_1 = require("../instl/InstlWrapper");
const translation_1 = require("../translation/translation");
const baseCentralSimpleProcess_1 = require("./baseCentralSimpleProcess");
class UnloadRunningProcesses extends baseCentralSimpleProcess_1.BaseCentralSimpleProcess {
    constructor(sessionData, source, validators) {
        super(sessionData, source, validators);
        this.failedMessage = translation_1.translation.PROGRESS__UNLOAD_RUNNING_PROCESSES__FAILED_TITLE;
        this.processMessage = translation_1.translation.PROGRESS__UNLOAD_RUNNING_PROCESSES__EXECUTION_TITLE;
        this.successMessage = translation_1.translation.PROGRESS__UNLOAD_RUNNING_PROCESSES__DONE_TITLE;
        this.cancelMessage = translation_1.translation.PROGRESS__UNLOAD_RUNNING_PROCESSES__CANCEL_TITLE;
    }
    async doPerform() {
        return InstlWrapper_1.instlWrapper.unloadRunningProcesses(this);
    }
}
exports.UnloadRunningProcesses = UnloadRunningProcesses;
