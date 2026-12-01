"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererExecuteProcess = void 0;
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("./common");
class ElectronRendererExecuteProcess {
    constructor() {
        this.requestBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.EXECUTE_EXTERNAL_PROCESS);
    }
    async start(command) {
        let { stdout, stderr } = await this.requestBridge.send([command]);
        if ((stderr?.trim() ?? "").length > 0) {
            throw stderr;
        }
        return stdout;
    }
}
exports.ElectronRendererExecuteProcess = ElectronRendererExecuteProcess;
