"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainSaveAs = void 0;
const electron_1 = require("electron");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
const promiseFactory_1 = require("../../async/promiseFactory");
const common_1 = require("./common");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
class ElectronMainSaveAs {
    constructor() {
        this.requestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.SAVE_AS_REQUEST, (window, options) => ElectronMainSaveAs.saveAsForWindow(window, options));
    }
    saveAs(options) {
        let first = electron_1.BrowserWindow.getAllWindows().find(b => b.isVisible());
        return first ? ElectronMainSaveAs.saveAsForWindow(first, options) : (0, promiseFactory_1.resolve)(null);
    }
    static async saveAsForWindow(window, options) {
        try {
            let properties = ["showOverwriteConfirmation", "createDirectory"];
            let filters = undefined;
            if ((options?.filters?.length || 0) > 0) {
                filters = options.filters?.map(f => {
                    return {
                        name: f.name,
                        extensions: [f.extension]
                    };
                });
            }
            let openDialogOptions = {
                title: options.dialogTitle,
                defaultPath: options.defaultName,
                properties: properties,
                filters: filters
            };
            return (await electron_1.dialog.showSaveDialog(window, openDialogOptions))?.filePath || null;
        }
        catch (e) {
            logger_1.logger.error("ElectronMainSaveAs::saveAs failed", types_1.CentralError.parse(e));
            return null;
        }
    }
}
exports.ElectronMainSaveAs = ElectronMainSaveAs;
