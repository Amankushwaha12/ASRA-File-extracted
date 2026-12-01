"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererInstallWle = void 0;
const electronRendererPromiseBridge_1 = require("../../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("../common");
class ElectronRendererInstallWle {
    constructor() {
        this.sourcePath = "";
        this.destinationPath = "";
        this.isWleInstalledRequestBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.IS_WLE_INSTALLED);
        this.shouldInstallWleRequestBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.SHOULD_INSTALL_WLE_REQUEST);
        this.installWleRequestBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.INSTALL_WLE_REQUEST);
    }
    static create() {
        return new ElectronRendererInstallWle();
    }
    isWleInstalled() {
        return this.isWleInstalledRequestBridge.send();
    }
    shouldInstallWle() {
        return this.shouldInstallWleRequestBridge.send();
    }
    installOrUpdateWle() {
        return this.installWleRequestBridge.send();
    }
}
exports.ElectronRendererInstallWle = ElectronRendererInstallWle;
