"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererFailover = void 0;
const promiseFactory_1 = require("../../async/promiseFactory");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
class ElectronRendererFailover {
    constructor(windowListenerID, requestBridgeName, responseBridgeName) {
        this.mainBridgeIsAliveRequest = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, requestBridgeName);
        this.mainBridgeIsAliveResponse = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, responseBridgeName);
        this.mainBridgeIsAliveRequest.subscribe(() => this.mainBridgeIsAliveResponse.bridge(windowListenerID, true));
    }
    isSplashScreenAlive() {
        return (0, promiseFactory_1.resolve)(true);
    }
    isRendererAlive() {
        return (0, promiseFactory_1.resolve)(true);
    }
}
exports.ElectronRendererFailover = ElectronRendererFailover;
