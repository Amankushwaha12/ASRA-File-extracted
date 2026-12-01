"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererPromiseBridge = void 0;
const electron_1 = require("electron");
const common_1 = require("./common");
const types_1 = require("../../types");
class ElectronRendererPromiseBridge {
    constructor(channelName) {
        this.channelName = `${common_1.ELECTRON_ASYNC_HANDLER_PREFIX}_${channelName}`;
    }
    async send(data) {
        try {
            return await electron_1.ipcRenderer.invoke(this.channelName, data);
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            if (parsedError.message.includes("No handler registered for")) {
                throw types_1.CentralError.clone(parsedError, {
                    message: `ElectronRendererPromiseBridge for channel ${this.channelName.substring(common_1.ELECTRON_ASYNC_HANDLER_PREFIX.length + 1)} is missing its' "ElectronMainPromiseBridge" make sure you have created and initialized it first from the main process.`
                });
            }
            throw parsedError;
        }
    }
}
exports.ElectronRendererPromiseBridge = ElectronRendererPromiseBridge;
