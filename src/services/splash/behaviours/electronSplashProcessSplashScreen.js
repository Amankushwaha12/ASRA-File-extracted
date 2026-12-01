"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronSplashProcessSplashScreen = void 0;
const eventHandler_1 = require("../../async/eventHandler");
const common_1 = require("./common");
const common_2 = require("../../async/bridge/common");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
class ElectronSplashProcessSplashScreen {
    constructor(windowListenerID) {
        this._restartOnSplash = false;
        this.onApplicationReady = new eventHandler_1.EventHandler();
        this.mainBridgeAppReady = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.SPLASH_APPLICATION_READY);
        this.mainBridgeAppReady.subscribe(ready => this.onApplicationReady.notify(ready));
        this.onShowSplash = new eventHandler_1.EventHandler();
        this.mainBridgeShowSplash = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.SPLASH_SHOW_SPLASH);
        this.mainBridgeShowSplash.subscribe(ready => this.onShowSplash.notify(ready));
        this.onShowApp = new eventHandler_1.EventHandler();
        this.mainBridgeShowApplication = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.SPLASH_SHOW_APPLICATION);
        this.onShowApp.subscribe(show => this.mainBridgeShowApplication.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, show));
        this.onPrepareApplication = new eventHandler_1.EventHandler();
        this.mainBridgePrepareApplication = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.SPLASH_PREPARE_APPLICATION);
        this.onPrepareApplication.subscribe(prepare => this.mainBridgePrepareApplication.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, prepare));
    }
    get restartOnSplash() {
        return this._restartOnSplash;
    }
    set restartOnSplash(value) {
        this._restartOnSplash = value;
    }
    async setRestartOnSplash(value) {
        this._restartOnSplash = value;
    }
    showApp() {
        this.onShowApp.notify(true);
    }
}
exports.ElectronSplashProcessSplashScreen = ElectronSplashProcessSplashScreen;
