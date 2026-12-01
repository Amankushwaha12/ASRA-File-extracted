"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererQuitRelaunch = void 0;
const common_1 = require("../common");
const electronRendererPromiseBridge_1 = require("../../../async/bridge/electronRendererPromiseBridge");
class ElectronRendererQuitRelaunch {
    constructor() {
        this.quitOrRelaunchRequestBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.QUIT_OR_RELAUNCH_REQUEST);
    }
    quit(relaunch) {
        return this.quitOrRelaunchRequestBridge.send(relaunch);
    }
}
exports.ElectronRendererQuitRelaunch = ElectronRendererQuitRelaunch;
