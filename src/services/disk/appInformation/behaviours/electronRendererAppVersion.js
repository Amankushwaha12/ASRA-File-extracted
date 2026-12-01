"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererAppVersion = void 0;
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("./common");
class ElectronRendererAppVersion {
    constructor(name, date, version, buildInfo) {
        this.name = name;
        this.date = date;
        this.version = version;
        this.buildInfo = buildInfo;
        this.setTitleRequestBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.SET_WINDOW_TITLE);
    }
    static async create() {
        let data = await (new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.CENTRAL_GET_APP_INFORMATION)).send();
        return new ElectronRendererAppVersion(data.name, data.date, data.version, data.buildInfo);
    }
    async setTitle(title) {
        await this.setTitleRequestBridge.send(title);
    }
}
exports.ElectronRendererAppVersion = ElectronRendererAppVersion;
