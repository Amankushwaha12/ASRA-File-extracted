"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererSaveAs = void 0;
const common_1 = require("./common");
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
class ElectronRendererSaveAs {
    constructor() {
        this.requestBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.SAVE_AS_REQUEST);
    }
    saveAs(options) {
        return this.requestBridge.send(options);
    }
}
exports.ElectronRendererSaveAs = ElectronRendererSaveAs;
