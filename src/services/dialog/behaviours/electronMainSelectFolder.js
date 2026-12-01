"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainSelectFolder = void 0;
const electron_1 = require("electron");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
const promiseFactory_1 = require("../../async/promiseFactory");
const common_1 = require("./common");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
class ElectronMainSelectFolder {
    constructor() {
        this.requestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.SELECT_FOLDER_REQUEST, (window, options) => ElectronMainSelectFolder.selectFolderForWindow(window, options));
    }
    selectFolder(options) {
        let first = electron_1.BrowserWindow.getAllWindows().find(b => b.isVisible());
        return first ? ElectronMainSelectFolder.selectFolderForWindow(first, options) : (0, promiseFactory_1.resolve)(null);
    }
    static async selectFolderForWindow(window, options) {
        try {
            let properties = ["openDirectory", "createDirectory", "promptToCreate"];
            let filters = undefined;
            if ((options?.filters?.length || 0) > 0) {
                properties.push("openFile");
                filters = options.filters?.map(f => {
                    return {
                        name: f.name,
                        extensions: [f.extension]
                    };
                });
            }
            let openDialogOptions = {
                title: "Please select a folder",
                defaultPath: options.origin,
                properties: properties,
                filters: filters
            };
            return (await electron_1.dialog.showOpenDialog(window, openDialogOptions))?.filePaths?.[0] || null;
        }
        catch (e) {
            logger_1.logger.error("ElectronRendererSelectFolder::selectFolder failed", types_1.CentralError.parse(e));
            return null;
        }
    }
}
exports.ElectronMainSelectFolder = ElectronMainSelectFolder;
