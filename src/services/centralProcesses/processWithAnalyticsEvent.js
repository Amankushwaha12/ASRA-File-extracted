"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProcessWithAnalyticsEvent = void 0;
const analyticsService_1 = require("../analytics/analyticsService");
const logger_1 = require("../log/logger");
const types_1 = require("../types");
class ProcessWithAnalyticsEvent {
    constructor(innerProcess, events) {
        this.innerProcess = innerProcess;
        this.events = events;
        this.iconProgressBar = !!innerProcess.iconProgressBar;
    }
    async perform() {
        let result = await this.innerProcess.perform();
        try {
            await analyticsService_1.analyticsService.collect(this.events, this.sessionData);
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::perform analytics collection failed`, types_1.CentralError.parse(e));
        }
        return result;
    }
    get sessionData() {
        return this.innerProcess.sessionData;
    }
    validate() {
        return this.innerProcess.validate();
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
    get support() {
        return this.innerProcess.support;
    }
}
exports.ProcessWithAnalyticsEvent = ProcessWithAnalyticsEvent;
