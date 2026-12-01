"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererGetSize = void 0;
const electronRendererPromiseBridge_1 = require("../../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("../common");
class ElectronRendererGetSize {
    constructor() {
        this.getSizeBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.GET_SIZE_REQUEST);
    }
    getSizeGB(path) {
        return this.getSizeBridge.send(path);
    }
}
exports.ElectronRendererGetSize = ElectronRendererGetSize;
