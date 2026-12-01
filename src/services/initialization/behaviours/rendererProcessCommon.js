"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isWindowVisible = void 0;
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("./common");
function isWindowVisible() {
    return (new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.IS_WINDOW_VISIBLE)).send();
}
exports.isWindowVisible = isWindowVisible;
