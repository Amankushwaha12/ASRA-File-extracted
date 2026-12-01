"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererSplashScreen = void 0;
const eventHandler_1 = require("../../async/eventHandler");
const common_1 = require("./common");
const common_2 = require("../../async/bridge/common");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
const logger_1 = require("../../log/logger");
class ElectronRendererSplashScreen {
    constructor(windowListenerID) {
        this._restartOnSplash = false;
        this.onApplicationReady = new eventHandler_1.EventHandler();
        this.onPrepareApplication = new eventHandler_1.EventHandler();
        this.mainBridgeApplicationReady = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.RENDERER_SPLASH_APPLICATION_READY);
        this.onApplicationReady.subscribe(ready => this.mainBridgeApplicationReady.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, ready));
        this.onShowSplash = new eventHandler_1.EventHandler();
        this.mainBridgeShowSplash = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.RENDERER_SPLASH_SHOW_SPLASH);
        this.onShowSplash.subscribe(preparing => this.mainBridgeShowSplash.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, preparing));
        this.onShowApp = new eventHandler_1.EventHandler();
        this.eventBridgeShowApplication = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.RENDERER_SPLASH_SHOW_APPLICATION);
        this.eventBridgeShowApplication.subscribe(show => this.onShowApp.notify(show));
        this.setRestartOnSplashBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.RENDERER_RESTART_ON_SPLASH);
    }
    get restartOnSplash() {
        return this._restartOnSplash;
    }
    set restartOnSplash(value) {
        logger_1.logger.info("ElectronRendererSplashProgress::restartOnSplash", value);
        this._restartOnSplash = value;
        this.setRestartOnSplashBridge.send(value).then();
    }
    async setRestartOnSplash(value) {
        logger_1.logger.info("ElectronRendererSplashProgress::setRestartOnSplash", value);
        this._restartOnSplash = value;
        await this.setRestartOnSplashBridge.send(value);
    }
    showApp() {
        this.eventBridgeShowApplication.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, true);
    }
}
exports.ElectronRendererSplashScreen = ElectronRendererSplashScreen;
