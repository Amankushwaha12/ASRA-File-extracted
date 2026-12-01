"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererAppFocus = void 0;
const electronRendererPromiseBridge_1 = require("../../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("../common");
class ElectronRendererAppFocus {
    constructor() {
        this.appFocusBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.APP_FOCUS_REQUEST);
    }
    bringAppToFocus() {
        return this.appFocusBridge.send();
    }
}
exports.ElectronRendererAppFocus = ElectronRendererAppFocus;
