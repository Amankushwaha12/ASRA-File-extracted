"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererOpenWithExternalProcess = void 0;
const url_1 = require("url");
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("./common");
class ElectronRendererOpenWithExternalProcess {
    constructor() {
        this.openPromiseBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.OPEN_WITH_EXTERNAL_BROWSER);
        this.browsePromiseBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.OPEN_EXTERNAL_BROWSE);
    }
    browse(path) {
        return this.browsePromiseBridge.send(path);
    }
    open(uri) {
        return this.openPromiseBridge.send(uri);
    }
    openFile(path) {
        return this.open((0, url_1.format)({
            pathname: path,
            protocol: "file:",
            slashes: true
        }));
    }
}
exports.ElectronRendererOpenWithExternalProcess = ElectronRendererOpenWithExternalProcess;
