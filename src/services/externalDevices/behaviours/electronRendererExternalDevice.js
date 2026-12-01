"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererExternalDevice = void 0;
const eventHandler_1 = require("../../async/eventHandler");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
const common_1 = require("./common");
class ElectronRendererExternalDevice {
    constructor(windowID) {
        this.eventBridge = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowID, common_1.EXTERNAL_DEVICES_CHANGED);
        this.eventBridge.subscribe(s => this.onDevicesChanged.notify(s));
        this.onDevicesChanged = new eventHandler_1.EventHandler();
    }
}
exports.ElectronRendererExternalDevice = ElectronRendererExternalDevice;
