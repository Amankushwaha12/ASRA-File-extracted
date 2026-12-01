"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainAppFocus = void 0;
const electron_1 = require("electron");
const electronMainPromiseBridge_1 = require("../../../async/bridge/electronMainPromiseBridge");
const common_1 = require("../common");
class ElectronMainAppFocus {
    constructor() {
        this.appFocusBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.APP_FOCUS_REQUEST, (window) => {
            this.restoreWindow(window);
            return this.bringAppToFocus();
        });
    }
    bringAppToFocus() {
        electron_1.app.focus({ steal: true });
        return Promise.resolve();
    }
    restoreWindow(window) {
        if (window.isMinimized()) {
            window.restore();
        }
    }
}
exports.ElectronMainAppFocus = ElectronMainAppFocus;
