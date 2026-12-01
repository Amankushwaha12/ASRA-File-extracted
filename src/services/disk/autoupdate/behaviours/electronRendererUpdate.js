"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererUpdate = void 0;
const common_1 = require("./common");
const eventHandler_1 = require("../../async/eventHandler");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
class ElectronRendererUpdate {
    constructor(windowListenerID) {
        this.mainCheckForUpdateBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.AUTO_UPDATE_CHECK_FOR_UPDATE);
        this.mainCancelUpdateBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.AUTO_UPDATE_CANCEL_REQUEST);
        this.onUpdateProgress = new eventHandler_1.EventHandler();
        this.mainDownloadProgressBridge = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.AUTO_UPDATE_DOWNLOAD_PROGRESS);
        this.mainDownloadProgressBridge.subscribe(p => this.onUpdateProgress.notify(p));
    }
    async checkForUpdate(option) {
        return this.mainCheckForUpdateBridge.send(option);
    }
    async cancelUpdate(option) {
        return this.mainCancelUpdateBridge.send(option);
    }
}
exports.ElectronRendererUpdate = ElectronRendererUpdate;
