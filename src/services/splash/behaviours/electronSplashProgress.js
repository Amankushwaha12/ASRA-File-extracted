"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronSplashProgress = void 0;
const electronBaseSplashProgress_1 = require("./electronBaseSplashProgress");
const common_1 = require("./common");
class ElectronSplashProgress extends electronBaseSplashProgress_1.ElectronBaseSplashProgress {
    constructor(windowListenerID) {
        super(windowListenerID, common_1.SPLASH_PROGRESS, common_1.SPLASH_PROGRESS_CANCEL, common_1.SPLASH_PROGRESS_DONE);
        this.mainBridgeProgress.subscribe(p => this.onProgress.notify(p));
        this.mainBridgeCancel.subscribe(c => this.onCancelRequest.notify(c));
        this.mainBridgeDone.subscribe(p => this.onDone.notify(p));
    }
}
exports.ElectronSplashProgress = ElectronSplashProgress;
