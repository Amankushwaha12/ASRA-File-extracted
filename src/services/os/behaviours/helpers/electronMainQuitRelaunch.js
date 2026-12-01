"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainQuitRelaunch = void 0;
const electron_1 = require("electron");
const promiseFactory_1 = require("../../../async/promiseFactory");
const electronMainPromiseBridge_1 = require("../../../async/bridge/electronMainPromiseBridge");
const common_1 = require("../common");
class ElectronMainQuitRelaunch {
    constructor() {
        this.quitOrRelaunchRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.QUIT_OR_RELAUNCH_REQUEST, (window, relaunch) => this.quit(relaunch));
    }
    quit(relaunch) {
        relaunch && electron_1.app.relaunch();
        electron_1.app.quit();
        return (0, promiseFactory_1.resolve)(true);
    }
}
exports.ElectronMainQuitRelaunch = ElectronMainQuitRelaunch;
