"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainAppVersion = void 0;
const electron_1 = require("electron");
const fs_1 = require("fs");
const osService_1 = require("../../os/osService");
const logger_1 = require("../../log/logger");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
const common_1 = require("./common");
const promiseFactory_1 = require("../../async/promiseFactory");
const common_2 = require("../../version/common");
const types_1 = require("../../types");
class ElectronMainAppVersion {
    constructor() {
        this.version = (0, common_2.extractVersionFromString)(electron_1.app.getVersion());
        this.name = electron_1.app.name;
        this.buildInfo = this.getInfo(osService_1.osService.concatPath(osService_1.osService.appPath, "envInfo.json"));
        try {
            let { mtime } = (0, fs_1.statSync)(osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "..", "..", "third-party-attributions.html"));
            this.date = mtime;
        }
        catch (e) {
            logger_1.logger.warn("ElectronMainAppVersion:: failed to parse build date");
            this.date = new Date(2022, 9);
        }
        this.getVersionRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.CENTRAL_GET_APP_INFORMATION, () => (0, promiseFactory_1.resolve)({
            version: this.version,
            name: this.name,
            date: this.date,
            buildInfo: this.buildInfo
        }));
        this.setTitleRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.SET_WINDOW_TITLE, ((window, title) => {
            window.setTitle(title);
            return (0, promiseFactory_1.resolve)(true);
        }));
    }
    async setTitle(title) {
        electron_1.BrowserWindow.getAllWindows().forEach(w => w.setTitle(title));
    }
    getInfo(filename) {
        let result = { buildNumber: "", machineName: "" };
        try {
            result = osService_1.osService.readJsonSync(filename);
        }
        catch (err) {
            logger_1.logger.warn(`${this.constructor.name}::getInfo unable to read file ${filename}`, types_1.CentralError.parse(err).message);
        }
        return result;
    }
}
exports.ElectronMainAppVersion = ElectronMainAppVersion;
