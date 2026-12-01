"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestInstl = void 0;
const InstlWrapper_1 = require("../instl/InstlWrapper");
const translation_1 = require("../translation/translation");
const baseCentralSimpleProcess_1 = require("./baseCentralSimpleProcess");
class TestInstl extends baseCentralSimpleProcess_1.BaseCentralSimpleProcess {
    constructor(sessionData, source, validators, dir) {
        super(sessionData, source, validators);
        this.failedMessage = translation_1.translation.PROGRESS__COMPLETE_CLEANUP__FAILED_TITLE;
        this.processMessage = "test instl failed";
        this.successMessage = "test instl success";
        this.cancelMessage = translation_1.translation.PROGRESS__COMPLETE_CLEANUP__CANCEL_TITLE;
        this.targetDir = dir;
    }
    doPerform() {
        return InstlWrapper_1.instlWrapper.runBasicAction(this, this.targetDir);
    }
}
exports.TestInstl = TestInstl;
