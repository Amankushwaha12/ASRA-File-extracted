"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstallWle = void 0;
const types_1 = require("./types");
const translation_1 = require("../translation/translation");
const baseCentralSimpleProcess_1 = require("./baseCentralSimpleProcess");
const wleService_1 = require("../wle/wleService");
const utils_1 = require("../utils");
const logger_1 = require("../log/logger");
class InstallWle extends baseCentralSimpleProcess_1.BaseCentralSimpleProcess {
    constructor(sessionData, source, validators) {
        super(sessionData, source, validators);
        this.failedMessage = translation_1.translation.INSTALL_WLE_PROCESS__FAILED_TITLE;
        this.processMessage = translation_1.translation.INSTALL_WLE_PROCESS__EXECUTION_TITLE;
        this.successMessage = translation_1.translation.INSTALL_WLE_PROCESS__DONE_TITLE;
        this.cancelMessage = translation_1.translation.INSTALL_WLE_PROCESS__CANCEL_TITLE;
    }
    async doPerform() {
        let result = {
            success: true,
            title: this.successMessage,
            description: this.processMessage,
            duration: 0,
        };
        let validationResult = await this.validate();
        if (validationResult.status !== types_1.eValidationStatus.success) {
            logger_1.logger.error("InstallWLE::doPerform validate result", types_1.eValidationStatus[validationResult.status], ...validationResult.issues);
            wleService_1.wleService.wleInstallValidationFailed = true;
            return {
                title: "",
                description: translation_1.translation.PROGRESS__VALIDATION_FAILED_TITLE,
                success: true,
                duration: 0
            };
        }
        let started = new Date();
        let success = await wleService_1.wleService.installOrUpdateWle();
        logger_1.logger.info(`${this.constructor.name}::doPerform installing WLE, success: ${success}`);
        result = { ...result, duration: (0, utils_1.getElapsedTime)(started) };
        if (!success) {
            result = {
                ...result,
                success: false,
                title: this.failedMessage
            };
        }
        return result;
    }
}
exports.InstallWle = InstallWle;
