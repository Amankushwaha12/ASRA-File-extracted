"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainPromiseBridge = void 0;
const electron_1 = require("electron");
const common_1 = require("./common");
class ElectronMainPromiseBridge {
    constructor(channelName, handler) {
        electron_1.ipcMain.handle(`${common_1.ELECTRON_ASYNC_HANDLER_PREFIX}_${channelName}`, async (event, args) => {
            let window = electron_1.BrowserWindow.fromWebContents(event.sender) ||
                electron_1.BrowserWindow.getAllWindows().find(w => w.id === event.sender.id);
            if (!window) {
                throw `Could not find with for webContents id ${event.sender.id}`;
            }
            return await handler(window, args);
        });
    }
}
exports.ElectronMainPromiseBridge = ElectronMainPromiseBridge;
