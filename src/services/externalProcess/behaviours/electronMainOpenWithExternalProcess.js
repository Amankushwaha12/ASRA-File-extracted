"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainOpenWithExternalProcess = void 0;
const electron_1 = require("electron");
const url_1 = require("url");
const common_1 = require("./common");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
class ElectronMainOpenWithExternalProcess {
    constructor() {
        this.openRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.OPEN_WITH_EXTERNAL_BROWSER, (_, uri) => this.open(uri));
        this.showLocationRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.OPEN_EXTERNAL_BROWSE, (_, path) => this.browse(path));
    }
    async open(uri) {
        await electron_1.shell.openExternal(uri);
    }
    async browse(path) {
        await electron_1.shell.showItemInFolder(path);
    }
    openFile(path) {
        return this.open((0, url_1.format)({
            pathname: path,
            protocol: "file:",
            slashes: true
        }));
    }
}
exports.ElectronMainOpenWithExternalProcess = ElectronMainOpenWithExternalProcess;
