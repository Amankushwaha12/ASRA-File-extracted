"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererShellVersion = void 0;
const electronRendererPromiseBridge_1 = require("../../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("../common");
class ElectronRendererShellVersion {
    constructor() {
        this.getShellVersionBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.GET_SHELL_VERSION_REQUEST);
    }
    getShellVersion() {
        return this.getShellVersionBridge.send();
    }
}
exports.ElectronRendererShellVersion = ElectronRendererShellVersion;
