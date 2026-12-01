"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererEventBridge = void 0;
const electron_1 = require("electron");
const eventHandler_1 = require("../eventHandler");
const common_1 = require("./common");
const utils_1 = require("../../utils");
class ElectronRendererEventBridge extends eventHandler_1.EventHandler {
    constructor(listenerID, eventName) {
        super();
        this.listenerID = listenerID;
        this.mainToRendererEventName = `${common_1.ELECTRON_MAIN_TO_RENDERER_PREFIX}_${eventName}`;
        this.rendererToMainEventName = `${common_1.ELECTRON_RENDERER_TO_MAIN_PREFIX}_${eventName}`;
        electron_1.ipcRenderer.on(this.mainToRendererEventName, (sender, data) => {
            let parsedData = (0, utils_1.tryParse)(data);
            if (!parsedData) {
                return;
            }
            if (!parsedData.id || parsedData.id === this.listenerID) {
                this.notify(parsedData.data);
            }
        });
    }
    bridge(id, data) {
        let request = {
            id: this.listenerID,
            data: data
        };
        electron_1.ipcRenderer.send(this.rendererToMainEventName, JSON.stringify(request));
    }
}
exports.ElectronRendererEventBridge = ElectronRendererEventBridge;
