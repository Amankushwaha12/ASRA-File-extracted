"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateSysInfoProcess = void 0;
const baseCentralSimpleProcess_1 = require("./baseCentralSimpleProcess");
const translation_1 = require("../translation/translation");
const types_1 = require("../async/types");
const osService_1 = require("../os/osService");
const utils_1 = require("../utils");
const common_1 = require("../progress/common");
const appInformationService_1 = require("../appInformation/appInformationService");
class CreateSysInfoProcess extends baseCentralSimpleProcess_1.BaseCentralSimpleProcess {
    constructor(sessionData, source) {
        super(sessionData, source, []);
        this.failedMessage = translation_1.translation.PROGRESS__CREATE_SYSTEM_INFO__FAILED_TITLE;
        this.processMessage = translation_1.translation.PROGRESS__CREATE_SYSTEM_INFO__EXECUTION_TITLE;
        this.successMessage = translation_1.translation.PROGRESS__CREATE_SYSTEM_INFO__DONE_TITLE;
        this.cancelMessage = (0, utils_1.stringFormat)(translation_1.translation.PROGRESS__CREATE_SYSTEM_INFO__CANCEL_TITLE, appInformationService_1.appInformationService.name);
    }
    async doPerform() {
        let result = { success: false, title: this.failedMessage, description: "", duration: 0 };
        let started = new Date();
        this.onProgress.notify({ progress: common_1.INDECISIVE_PROGRESS, title: this.processMessage, addendum: translation_1.translation.PROGRESS__THIS_MIGHT_TAKE_A_WHILE_ADDENDUM,
            description: "",
            canBeCancelled: types_1.eProgressCanBeCancelled.no,
            status: types_1.eProgressStatus.running });
        if (await osService_1.osService.createSysInfo()) {
            result = { ...result, success: true, title: this.successMessage };
        }
        return { ...result, duration: (0, utils_1.getElapsedTime)(started) };
    }
}
exports.CreateSysInfoProcess = CreateSysInfoProcess;
