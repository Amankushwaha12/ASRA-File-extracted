"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainAppPaths = void 0;
const electron_1 = require("electron");
const path_1 = require("path");
const electronMainPromiseBridge_1 = require("../../../async/bridge/electronMainPromiseBridge");
const common_1 = require("../common");
const promiseFactory_1 = require("../../../async/promiseFactory");
class ElectronMainAppPaths {
    constructor() {
        this.appPath = electron_1.app.getAppPath();
        this.externalResourcesPath = (0, path_1.join)(electron_1.app.isPackaged ? (0, path_1.dirname)(this.appPath) : this.appPath, "res", "external");
        this.desktopPath = ElectronMainAppPaths.safeGetPath("desktop");
        this.documentsPath = ElectronMainAppPaths.safeGetPath("documents");
        this.homePath = ElectronMainAppPaths.safeGetPath("home");
        this.appDataPath = ElectronMainAppPaths.safeGetPath("appData");
        this.internalCachePath = ElectronMainAppPaths.safeGetPath("userData");
        this.getAppPathRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.GET_APP_PATH_REQUEST, () => (0, promiseFactory_1.resolve)({
            appPath: this.appPath,
            appDataPath: this.appDataPath,
            desktopPath: this.desktopPath,
            documentsPath: this.documentsPath,
            externalResourcesPath: this.externalResourcesPath,
            homePath: this.homePath,
            internalCachePath: this.internalCachePath
        }));
    }
    static safeGetPath(path) {
        try {
            return electron_1.app.getPath(path);
        }
        catch (e) {
            let isMac = process.platform === common_1.NODE_MAC_PROCESS_PLATFORM;
            let tempFolderEnv = isMac ? "TMPDIR" : "TEMP";
            return process.env[tempFolderEnv] || process.env.PWD || (isMac ? "/" : "C:\\");
        }
    }
}
exports.ElectronMainAppPaths = ElectronMainAppPaths;
