"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseCentralSimpleProcess = void 0;
const types_1 = require("./types");
const common_1 = require("./common");
const eventHandler_1 = require("../async/eventHandler");
const types_2 = require("../types");
const logger_1 = require("../log/logger");
class BaseCentralSimpleProcess {
    constructor(sessionData, source, validators) {
        this.support = (0, common_1.createGenericUserInteractiveSupport)();
        this.sessionData = sessionData;
        this.source = source;
        this.validators = validators;
        this.onProgress = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
        this.onCancelRequest = new eventHandler_1.EventHandler();
    }
    async perform() {
        let result;
        try {
            result = await this.doPerform();
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::perform doPerform exception`, types_1.eCentralProcessSource[this.source], parsedError.message, parsedError.stack);
            result = { success: false, description: parsedError.message, title: this.failedMessage, duration: 0 };
        }
        this.onDone.notify(result);
        return result;
    }
    validate() {
        return (0, common_1.getValidationResult)(this.validators);
    }
}
exports.BaseCentralSimpleProcess = BaseCentralSimpleProcess;
