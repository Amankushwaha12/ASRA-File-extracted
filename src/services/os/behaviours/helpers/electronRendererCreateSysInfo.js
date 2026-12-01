"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererCreateSysInfo = void 0;
const electronRendererPromiseBridge_1 = require("../../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("../common");
class ElectronRendererCreateSysInfo {
    constructor() {
        this.createSysInfoBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.CREATE_SYS_INFO_REQUEST);
    }
    createSysInfo() {
        return this.createSysInfoBridge.send();
    }
}
exports.ElectronRendererCreateSysInfo = ElectronRendererCreateSysInfo;
