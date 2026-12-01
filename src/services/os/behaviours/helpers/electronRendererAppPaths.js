"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererAppPaths = void 0;
const electronRendererPromiseBridge_1 = require("../../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("../common");
class ElectronRendererAppPaths {
    constructor(source) {
        this.appPath = source.appPath;
        this.appDataPath = source.appDataPath;
        this.desktopPath = source.desktopPath;
        this.documentsPath = source.documentsPath;
        this.homePath = source.homePath;
        this.internalCachePath = source.internalCachePath;
        this.externalResourcesPath = source.externalResourcesPath;
    }
    static async create() {
        let data = await (new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.GET_APP_PATH_REQUEST)).send();
        return new ElectronRendererAppPaths(data);
    }
}
exports.ElectronRendererAppPaths = ElectronRendererAppPaths;
