"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererFileAssociation = void 0;
const eventHandler_1 = require("../../async/eventHandler");
const common_1 = require("../common");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
class ElectronRendererFileAssociation {
    constructor(windowListenerID) {
        this.onOpenFileRequest = new eventHandler_1.RetroactiveEventHandler();
        this.openFileBridge = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.OPEN_FILE);
        this.openFileBridge.subscribe(data => this.onOpenFileRequest.notify(data));
        this.onOpenFileRequest.subscribe(lastPath => this.lastPath = lastPath);
        this.openFileBridge.bridge(windowListenerID, {});
    }
    stop() {
        this.openFileBridge.unsubscribeAll();
        this.onOpenFileRequest.unsubscribeAll();
    }
    peek() {
        return this.lastPath || null;
    }
}
exports.ElectronRendererFileAssociation = ElectronRendererFileAssociation;
