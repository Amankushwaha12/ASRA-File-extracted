"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.splashService = void 0;
const logger_1 = require("../log/logger");
class SplashService {
    init(splashBehaviour, progressBehaviour) {
        this.splashBehaviour = splashBehaviour;
        this.progressBehaviour = progressBehaviour;
    }
    get onShowSplash() {
        return this.splashBehaviour.onShowSplash;
    }
    get onApplicationReady() {
        return this.splashBehaviour.onApplicationReady;
    }
    get onShowApp() {
        return this.splashBehaviour.onShowApp;
    }
    get onCancelRequest() {
        return this.progressBehaviour.onCancelRequest;
    }
    get onDone() {
        return this.progressBehaviour.onDone;
    }
    get onProgress() {
        return this.progressBehaviour.onProgress;
    }
    get onPrepareApplication() {
        return this.splashBehaviour.onPrepareApplication;
    }
    get restartOnSplash() {
        return this.splashBehaviour.restartOnSplash;
    }
    set restartOnSplash(value) {
        logger_1.logger.info("SplashService::restartOnSplash", value);
        this.splashBehaviour.restartOnSplash = value;
    }
    async setRestartOnSplash(value) {
        logger_1.logger.info("SplashService::setRestartOnSplash", value);
        if (this.splashBehaviour.setRestartOnSplash) {
            await this.splashBehaviour.setRestartOnSplash(value);
            return;
        }
        this.splashBehaviour.restartOnSplash = value;
    }
    showApp() {
        logger_1.logger.info("SplashService::showApp");
        if (this.splashBehaviour.showApp) {
            this.splashBehaviour.showApp();
            return;
        }
        this.splashBehaviour.onShowApp.notify(true);
    }
}
exports.splashService = new SplashService();
