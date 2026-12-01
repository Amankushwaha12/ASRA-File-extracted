"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcessWithDialog = void 0;
const types_1 = require("./types");
const dialogService_1 = require("../dialog/dialogService");
const progress_1 = require("../../areas/dialogs/progress");
const types_2 = require("../types");
const logger_1 = require("../log/logger");
const types_3 = require("../async/types");
const translation_1 = require("../translation/translation");
const utils_1 = require("../utils");
const promiseFactory_1 = require("../async/promiseFactory");
const common_1 = require("../progress/common");
class ProcessWithDialog {
    constructor(innerProcess, autoClosing, closeAfterCancel) {
        this.innerProcess = innerProcess;
        this.autoClosing = autoClosing;
        this.closeAfterCancel = !!closeAfterCancel;
        this.iconProgressBar = !!this.innerProcess.iconProgressBar;
    }
    validate() {
        return this.innerProcess.validate();
    }
    async perform() {
        let result;
        let started = new Date();
        let progressInfo = null;
        try {
            let validationResult = await this.validate();
            if (validationResult.status !== types_1.eValidationStatus.success) {
                logger_1.logger.error("ProcessWithDialog::perform validate result", types_1.eValidationStatus[validationResult.status], ...validationResult.issues);
                return {
                    title: translation_1.translation.PROGRESS__VALIDATION_FAILED_TITLE,
                    description: "",
                    success: false,
                    duration: 0
                };
            }
            if (this.innerProcess.customMessage) {
                progressInfo = {
                    status: types_3.eProgressStatus.running,
                    title: this.innerProcess.processMessage,
                    description: "",
                    progress: common_1.INDECISIVE_PROGRESS
                };
            }
            let dialogInfo = {
                title: "", customContentClass: progress_1.Progress, args: [this, false, progressInfo],
                className: "progress",
                autoClosing: this.autoClosing,
                closeAfterCancel: this.closeAfterCancel,
                closeable: false
            };
            await (0, promiseFactory_1.whenAll)([dialogService_1.dialogService.showDialog(dialogInfo),
                this.innerProcess.perform().then(r => result = r)]);
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::doPerform error`, parsedError);
            result = {
                success: false, title: translation_1.translation.PROGRESS__VALIDATION_FAILED_TITLE, error: parsedError, description: parsedError.message,
                duration: (0, utils_1.getElapsedTime)(started)
            };
        }
        return result;
    }
    get onCancelRequest() {
        return this.innerProcess.onCancelRequest;
    }
    get onDone() {
        return this.innerProcess.onDone;
    }
    get onProgress() {
        return this.innerProcess.onProgress;
    }
    get sessionData() {
        return this.innerProcess.sessionData;
    }
    get source() {
        return this.innerProcess.source;
    }
    get successMessage() {
        return this.innerProcess.successMessage;
    }
    get failedMessage() {
        return this.innerProcess.failedMessage;
    }
    get processMessage() {
        return this.innerProcess.successMessage;
    }
    get cancelMessage() {
        return this.innerProcess.cancelMessage;
    }
    get addendumMessage() {
        return this.innerProcess.addendumMessage;
    }
    get support() {
        return this.innerProcess.support;
    }
}
exports.ProcessWithDialog = ProcessWithDialog;
