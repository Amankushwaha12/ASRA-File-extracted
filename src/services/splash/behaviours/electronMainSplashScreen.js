"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainSplashScreen = void 0;
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const eventHandler_1 = require("../../async/eventHandler");
const common_1 = require("../../async/bridge/common");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
const common = __importStar(require("./common"));
class ElectronMainSplashScreen {
    constructor() {
        this._restartOnSplash = false;
        this.onDone = new eventHandler_1.EventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onShowSplash = new eventHandler_1.EventHandler();
        this.onPrepareApplication = new eventHandler_1.EventHandler();
        this.onApplicationReady = new eventHandler_1.EventHandler();
        this.onShowApp = new eventHandler_1.EventHandler();
        this.splashBridgeShowSplash = new electronMainEventBridge_1.ElectronMainEventBridge(common.SPLASH_SHOW_SPLASH);
        this.splashBridgeApplicationReady = new electronMainEventBridge_1.ElectronMainEventBridge(common.SPLASH_APPLICATION_READY);
        this.splashBridgeShowApp = new electronMainEventBridge_1.ElectronMainEventBridge(common.SPLASH_SHOW_APPLICATION);
        this.splashBridgePrepareApplication = new electronMainEventBridge_1.ElectronMainEventBridge(common.SPLASH_PREPARE_APPLICATION);
        this.splashBridgeProgress = new electronMainEventBridge_1.ElectronMainEventBridge(common.SPLASH_PROGRESS);
        this.splashBridgeCancel = new electronMainEventBridge_1.ElectronMainEventBridge(common.SPLASH_PROGRESS_CANCEL);
        this.splashBridgeDone = new electronMainEventBridge_1.ElectronMainEventBridge(common.SPLASH_PROGRESS_DONE);
        this.rendererBridgeShowSplash = new electronMainEventBridge_1.ElectronMainEventBridge(common.RENDERER_SPLASH_SHOW_SPLASH);
        this.rendererBridgeApplicationReady = new electronMainEventBridge_1.ElectronMainEventBridge(common.RENDERER_SPLASH_APPLICATION_READY);
        this.rendererBridgeCancel = new electronMainEventBridge_1.ElectronMainEventBridge(common.RENDERER_SPLASH_PROGRESS_CANCEL);
        this.rendererBridgeDone = new electronMainEventBridge_1.ElectronMainEventBridge(common.RENDERER_SPLASH_PROGRESS_DONE);
        this.rendererBridgeProgress = new electronMainEventBridge_1.ElectronMainEventBridge(common.RENDERER_SPLASH_PROGRESS);
        this.rendererBridgeShowApp = new electronMainEventBridge_1.ElectronMainEventBridge(common.RENDERER_SPLASH_SHOW_APPLICATION);
        this.getRestartOnSplashBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common.RENDERER_RESTART_ON_SPLASH, async (_, data) => this._restartOnSplash = data);
        this.rendererBridgeCancel.subscribe(cancel => this.onCancelRequest.notify(cancel.data));
        this.rendererBridgeDone.subscribe(done => this.onDone.notify(done.data));
        this.rendererBridgeProgress.subscribe(progressEvent => this.onProgress.notify(progressEvent.data));
        this.rendererBridgeShowSplash.subscribe(preparing => this.onShowSplash.notify(preparing.data));
        this.rendererBridgeApplicationReady.subscribe(show => this.onApplicationReady.notify(show.data));
        this.splashBridgeShowApp.subscribe(show => this.onShowApp.notify(show.data));
        this.splashBridgePrepareApplication.subscribe(show => this.onPrepareApplication.notify(show.data));
        this.onProgress.subscribe(p => this.splashBridgeProgress.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, p));
        this.onDone.subscribe(d => this.splashBridgeDone.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, d));
        this.onShowSplash.subscribe(preparing => this.splashBridgeShowSplash.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, preparing));
        this.onApplicationReady.subscribe(ready => this.splashBridgeApplicationReady.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, ready));
        this.onShowApp.subscribe(s => this.rendererBridgeShowApp.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, s));
        this.onCancelRequest.subscribe(cancel => this.splashBridgeCancel.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, cancel));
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
exports.ElectronMainSplashScreen = ElectronMainSplashScreen;
