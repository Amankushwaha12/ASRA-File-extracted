"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronBaseSplashProgress = void 0;
const eventHandler_1 = require("../../async/eventHandler");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
class ElectronBaseSplashProgress {
    constructor(windowListenerID, progressEventName, cancelEventName, doneEventName) {
        this.windowListenerID = windowListenerID;
        this.mainBridgeProgress = new electronRendererEventBridge_1.ElectronRendererEventBridge(this.windowListenerID, progressEventName);
        this.onProgress = new eventHandler_1.EventHandler();
        this.mainBridgeCancel = new electronRendererEventBridge_1.ElectronRendererEventBridge(this.windowListenerID, cancelEventName);
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.mainBridgeDone = new electronRendererEventBridge_1.ElectronRendererEventBridge(this.windowListenerID, doneEventName);
        this.onDone = new eventHandler_1.EventHandler();
    }
}
exports.ElectronBaseSplashProgress = ElectronBaseSplashProgress;
