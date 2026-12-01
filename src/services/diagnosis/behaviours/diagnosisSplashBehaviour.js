"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiagnosisSplashBehaviour = void 0;
const eventHandler_1 = require("../../async/eventHandler");
const types_1 = require("../types");
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
class DiagnosisSplashBehaviour {
    constructor(windowId) {
        this.reporters = [];
        this.onChange = new eventHandler_1.EventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.diagnoseRequestBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(types_1.DIAGNOSE_CHANNEL_NAME);
        this.diagnoseProgress = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowId, types_1.DIAGNOSE_PROGRESS_CHANNEL_NAME);
        this.diagnoseDone = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowId, types_1.DIAGNOSE_ON_DONE_CHANNEL_NAME);
        this.diagnoseProgress.subscribe((d) => {
            this.onProgress.notify(d);
        });
        this.diagnoseDone.subscribe((d) => this.onDone.notify(d));
    }
    async diagnose() {
        return await this.diagnoseRequestBridge.send();
    }
}
exports.DiagnosisSplashBehaviour = DiagnosisSplashBehaviour;
