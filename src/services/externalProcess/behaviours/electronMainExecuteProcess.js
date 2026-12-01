"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainExecuteProcess = void 0;
const child_process_1 = require("child_process");
const promiseFactory_1 = require("../../async/promiseFactory");
const logger_1 = require("../../log/logger");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
const common_1 = require("./common");
class ElectronMainExecuteProcess {
    constructor() {
        this.requestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.EXECUTE_EXTERNAL_PROCESS, async (window, data) => {
            let [command, ..._] = [...data];
            return ElectronMainExecuteProcess.promisifiedExec(command, common_1.NO_SHELL);
        });
    }
    async start(command) {
        logger_1.logger.verbose("ShellProcess::start", command);
        let { stdout, stderr } = await ElectronMainExecuteProcess.promisifiedExec(command, common_1.NO_SHELL);
        if ((stderr?.trim() ?? "").length > 0) {
            throw stderr;
        }
        return stdout;
    }
}
exports.ElectronMainExecuteProcess = ElectronMainExecuteProcess;
ElectronMainExecuteProcess.promisifiedExec = (0, promiseFactory_1.promisify)(child_process_1.exec);
