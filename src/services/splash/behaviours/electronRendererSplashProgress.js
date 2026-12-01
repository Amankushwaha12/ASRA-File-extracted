"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererSplashProgress = void 0;
const common_1 = require("../../async/bridge/common");
const electronBaseSplashProgress_1 = require("./electronBaseSplashProgress");
const common_2 = require("./common");
class ElectronRendererSplashProgress extends electronBaseSplashProgress_1.ElectronBaseSplashProgress {
    constructor(windowListenerID) {
        super(windowListenerID, common_2.RENDERER_SPLASH_PROGRESS, common_2.RENDERER_SPLASH_PROGRESS_CANCEL, common_2.RENDERER_SPLASH_PROGRESS_DONE);
        this.onDone.subscribe(p => this.mainBridgeDone.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, p));
        this.onProgress.subscribe(p => this.mainBridgeProgress.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, p));
        this.onCancelRequest.subscribe(p => this.mainBridgeCancel.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, p));
    }
}
exports.ElectronRendererSplashProgress = ElectronRendererSplashProgress;
