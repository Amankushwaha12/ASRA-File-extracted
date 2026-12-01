"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainEventBridge = void 0;
const electron_1 = require("electron");
const eventHandler_1 = require("../eventHandler");
const utils_1 = require("../../utils");
const common_1 = require("./common");
class ElectronMainEventBridge extends eventHandler_1.EventHandler {
    constructor(eventName) {
        super();
        this.mainToRendererEventName = `${common_1.ELECTRON_MAIN_TO_RENDERER_PREFIX}_${eventName}`;
        this.rendererToMainEventName = `${common_1.ELECTRON_RENDERER_TO_MAIN_PREFIX}_${eventName}`;
        electron_1.ipcMain.on(this.rendererToMainEventName, (sender, data) => {
            let parsedData = (0, utils_1.tryParse)(data);
            if (!parsedData) {
                return;
            }
            this.notify(parsedData);
        });
    }
    bridge(id, data) {
        let request = {
            id: id,
            data: data
        };
        electron_1.BrowserWindow.getAllWindows()
            .filter(window => id === 0 || window.id === id)
            .forEach(window => window.webContents.send(this.mainToRendererEventName, JSON.stringify(request)));
    }
}
exports.ElectronMainEventBridge = ElectronMainEventBridge;
