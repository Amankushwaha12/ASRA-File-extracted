"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SplashProcess = void 0;
const splash_1 = require("../splash/splash");
const decorators_1 = require("../decorators/decorators");
const utils_1 = require("../utils");
class SplashProcess {
    constructor(innerProcess) {
        this.innerProcess = innerProcess;
    }
    validate() {
        return this.innerProcess.validate();
    }
    async perform() {
        let result;
        let started = new Date();
        let progressListenerId = this.innerProcess.onProgress.subscribe(p => splash_1.splashService.onProgress.notify(p));
        try {
            result = await this.innerProcess.perform();
        }
        catch (e) {
            result = {
                title: this.innerProcess.failedMessage, description: "",
                success: false, duration: (0, utils_1.getElapsedTime)(started)
            };
        }
        finally {
            this.innerProcess.onProgress.unsubscribeByID(progressListenerId);
        }
        splash_1.splashService.onDone.notify(result);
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
exports.SplashProcess = SplashProcess;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("SplashProcess::perform")
], SplashProcess.prototype, "perform", null);
