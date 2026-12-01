"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChainedProcess = void 0;
const types_1 = require("./types");
const types_2 = require("../async/types");
const logger_1 = require("../log/logger");
const types_3 = require("../types");
const eventHandler_1 = require("../async/eventHandler");
const common_1 = require("./common");
const common_2 = require("../progress/common");
const utils_1 = require("../utils");
const common_3 = require("../../session/common");
class ChainedProcess {
    constructor(first, second, firstProcessWeight, secondProcessTitle, secondProcessDescription, secondProcessIsIntegrated, secondProcessIsMain) {
        this.first = first;
        this.second = second;
        this.firstProcessWeight = firstProcessWeight;
        this.secondsProcessWeight = 1 - firstProcessWeight;
        this.secondProcessTitle = secondProcessTitle;
        this.secondProcessDescription = secondProcessDescription;
        this.secondProcessIsIntegrated = secondProcessIsIntegrated;
        this.secondProcessIsMain = !!secondProcessIsMain;
        this.onProgress = new eventHandler_1.EventHandler();
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
        this.currentProcess = this.first;
        this.done = false;
        this.restartRequired = false;
        this.iconProgressBar = !!first.iconProgressBar || !!second.iconProgressBar;
        this.first.onProgress.subscribe(firstProcessProgress => {
            if (this.currentProcess !== this.first) {
                return;
            }
            let progressValue = firstProcessProgress.progress === common_2.INDECISIVE_PROGRESS ? common_2.INDECISIVE_PROGRESS : (firstProcessProgress.progress * this.firstProcessWeight);
            this.onProgress.notify({ ...firstProcessProgress, progress: progressValue });
        });
        this.second.onProgress.subscribe(secondsProcessProgress => {
            if (this.currentProcess !== this.second) {
                return;
            }
            let secondsProcessPercentage = (secondsProcessProgress.progress === common_2.INDECISIVE_PROGRESS ? 0 : secondsProcessProgress.progress);
            let progressValue = (secondsProcessPercentage * this.secondsProcessWeight + this.firstProcessWeight * 100);
            this.onProgress.notify({ ...secondsProcessProgress, progress: progressValue });
        });
        this.onCancelRequest.subscribe(data => {
            !this.done && this.currentProcess.onCancelRequest.notify(data);
            this.done = true;
        });
    }
    async perform() {
        let start = new Date();
        try {
            let firstProcessResult = await this.first.perform();
            if (!firstProcessResult.success) {
                this.onDone.notify(firstProcessResult);
                logger_1.logger.warn("ChainedProcess::perform first process completed with errors, will not continue to seconds process");
                return firstProcessResult;
            }
            this.currentProcess = this.second;
            this.onProgress.notify({
                progress: this.firstProcessWeight * 100,
                status: types_2.eProgressStatus.running,
                description: this.secondProcessDescription,
                title: this.secondProcessTitle
            });
            let secondProcessResult = await this.second.perform();
            let title = secondProcessResult.description === common_3.SESSION_APPLICATION_EXCEPTION ? secondProcessResult.title
                : (secondProcessResult.success ? this.successMessage : this.failedMessage);
            let overallResult = {
                ...secondProcessResult, title,
                restartRequired: firstProcessResult.restartRequired || secondProcessResult.restartRequired
            };
            this.onDone.notify(overallResult);
            return overallResult;
        }
        catch (e) {
            logger_1.logger.error("ChainedProcess::perform failed", types_3.CentralError.parse(e));
            return {
                title: "Error has occurred when running process, please see logs for details",
                description: "",
                success: false,
                duration: (0, utils_1.getElapsedTime)(start)
            };
        }
    }
    async validate() {
        let firstResult = await this.first.validate();
        if (firstResult.status !== types_1.eValidationStatus.success) {
            return firstResult;
        }
        return (0, common_1.combineValidationResults)([
            firstResult,
            await this.second.validate()
        ]);
    }
    get sessionData() {
        return this.currentProcess.sessionData;
    }
    get source() {
        return this.currentProcess.source;
    }
    get successMessage() {
        return this.main.successMessage;
    }
    get cancelMessage() {
        return this.main.cancelMessage;
    }
    get failedMessage() {
        return this.secondProcessIsIntegrated ? this.main.failedMessage : this.currentProcess.failedMessage;
    }
    get processMessage() {
        return this.currentProcess.processMessage;
    }
    get addendumMessage() {
        return this.currentProcess.addendumMessage;
    }
    get support() {
        return this.secondProcessIsIntegrated ? this.main.support : this.currentProcess.support;
    }
    get main() {
        return this.secondProcessIsMain ? this.second : this.first;
    }
}
exports.ChainedProcess = ChainedProcess;
