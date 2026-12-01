"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererLiveProcess = void 0;
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("./common");
const eventHandler_1 = require("../../async/eventHandler");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
class ElectronRendererLiveProcess {
    constructor(windowListenerID) {
        this.windowListenerID = windowListenerID;
        this.getUniqueIDBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.GET_UNIQUE_ID_FOR_LIVE_PROCESS);
        this.processStartBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.LIVE_EXTERNAL_PROCESS_START);
        this.processCancelBridge = new electronRendererEventBridge_1.ElectronRendererEventBridge(this.windowListenerID, common_1.LIVE_EXTERNAL_PROCESS_CANCEL);
        this.processDataBridge = new electronRendererEventBridge_1.ElectronRendererEventBridge(this.windowListenerID, common_1.LIVE_EXTERNAL_PROCESS_DATA);
    }
    live(command, parser, ...args) {
        let id = "";
        let onDataReceived = new eventHandler_1.EventHandler();
        let p = new Promise(async (resolve, reject) => {
            id = await this.getUniqueIDBridge.send();
            let onDataReceivedListenerID = this.processDataBridge.subscribe(ea => ea.uniqueID === id && onDataReceived.notify(parser(ea.data)));
            try {
                let result = await this.processStartBridge.send({ command: command, args: args || [], uniqueID: id });
                if (result.success) {
                    resolve(result.stdout ? [parser(result.stdout)] : []);
                }
                else {
                    reject(result.error || "Unspecified errors");
                }
            }
            finally {
                onDataReceivedListenerID && this.processDataBridge.unsubscribeByID(onDataReceivedListenerID);
            }
        });
        return {
            result: p,
            onDataReceived: onDataReceived,
            cancel: () => id && this.processCancelBridge.bridge(this.windowListenerID, id)
        };
    }
}
exports.ElectronRendererLiveProcess = ElectronRendererLiveProcess;
