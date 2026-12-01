"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererAppProgressReporter = void 0;
const eventHandler_1 = require("../../async/eventHandler");
const common_1 = require("./common");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
class ElectronRendererAppProgressReporter {
    constructor(windowListenerID) {
        this.mainProgress = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.PROGRESS_REPORTER_PROGRESS);
        this.onProgress = new eventHandler_1.EventHandler();
        this.onProgress.subscribe(progress => this.mainProgress.bridge(windowListenerID, progress));
        this.mainProgressDone = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.PROGRESS_REPORTER_PROGRESS_DONE);
        this.onDone = new eventHandler_1.EventHandler();
        this.onDone.subscribe(done => this.mainProgressDone.bridge(windowListenerID, done));
        this.mainProgressCancel = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.PROGRESS_REPORTER_PROGRESS_CANCEL);
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onCancelRequest.subscribe(cancel => this.mainProgressCancel.bridge(windowListenerID, cancel));
    }
}
exports.ElectronRendererAppProgressReporter = ElectronRendererAppProgressReporter;
