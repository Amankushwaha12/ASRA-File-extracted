"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VersionOrganizer = void 0;
const InstlWrapper_1 = require("../instl/InstlWrapper");
const translation_1 = require("../translation/translation");
const baseCentralSimpleProcess_1 = require("./baseCentralSimpleProcess");
class VersionOrganizer extends baseCentralSimpleProcess_1.BaseCentralSimpleProcess {
    constructor(sessionData, source, validators) {
        super(sessionData, source, validators);
        this.failedMessage = translation_1.translation.PROGRESS__VERSION_ORGANIZER__FAILED_TITLE;
        this.processMessage = translation_1.translation.PROGRESS__VERSION_ORGANIZER__EXECUTION_TITLE;
        this.successMessage = translation_1.translation.PROGRESS__VERSION_ORGANIZER__DONE_TITLE;
        this.cancelMessage = translation_1.translation.PROGRESS__VERSION_ORGANIZER__CANCEL_TITLE;
    }
    doPerform() {
        return InstlWrapper_1.instlWrapper.runVersionOrganizer(this);
    }
}
exports.VersionOrganizer = VersionOrganizer;
