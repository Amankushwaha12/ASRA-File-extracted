"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererProtocolURI = void 0;
const eventHandler_1 = require("../../async/eventHandler");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
const common_1 = require("../common");
class ElectronRendererProtocolURI {
    constructor(windowListenerID) {
        this.lastUrl = null;
        this.onOpenProtocolURL = new eventHandler_1.EventHandler();
        this.openURIBridge = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.OPEN_URI);
        this.openURIBridge.subscribe(url => this.onOpenProtocolURL.notify(new URL(url)));
        this.onOpenProtocolURL.subscribe(url => this.lastUrl = url);
        this.openURIBridge.bridge(windowListenerID, {});
    }
    stop() {
        this.openURIBridge.unsubscribeAll();
        this.onOpenProtocolURL.unsubscribeAll();
    }
    peek() {
        return this.lastUrl;
    }
}
exports.ElectronRendererProtocolURI = ElectronRendererProtocolURI;
