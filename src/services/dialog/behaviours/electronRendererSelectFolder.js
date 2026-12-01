"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererSelectFolder = void 0;
const common_1 = require("./common");
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
class ElectronRendererSelectFolder {
    constructor() {
        this.requestBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.SELECT_FOLDER_REQUEST);
    }
    selectFolder(options) {
        return this.requestBridge.send(options);
    }
}
exports.ElectronRendererSelectFolder = ElectronRendererSelectFolder;
