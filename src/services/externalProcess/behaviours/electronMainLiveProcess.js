"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainLiveProcess = void 0;
const child_process_1 = require("child_process");
const eventHandler_1 = require("../../async/eventHandler");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
const common_1 = require("./common");
const promiseFactory_1 = require("../../async/promiseFactory");
const osService_1 = require("../../os/osService");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const translation_1 = require("../../translation/translation");
class ElectronMainLiveProcess {
    constructor() {
        this.idCounter = 0;
        this.processesMap = new Map();
        this.processCancelBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.LIVE_EXTERNAL_PROCESS_CANCEL);
        this.getUniqueIDBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.GET_UNIQUE_ID_FOR_LIVE_PROCESS, _window => (0, promiseFactory_1.resolve)((++this.idCounter).toString()));
        this.processStartBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.LIVE_EXTERNAL_PROCESS_START, (w, r) => this.processStartHandler(w, r));
        this.processDataBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.LIVE_EXTERNAL_PROCESS_DATA);
    }
    live(command, parser, ...args) {
        logger_1.logger.info("ElectronMainLiveProcess::start", command, ...args);
        let buffer = [];
        let errorBuffer = [];
        let innerProcess = (0, child_process_1.spawn)(command, args, common_1.NO_SHELL);
        let onDataReceived = new eventHandler_1.EventHandler();
        let cancelled = false;
        let promise = new Promise((resolve, reject) => {
            let fulfilled = false;
            if (!innerProcess.stdout || !innerProcess.stderr) {
                reject(`Could not connect to process output ${command}`);
                return;
            }
            innerProcess.stdout.on("data", chunk => {
                let chunkStr = chunk ? chunk.toString() : "";
                let object = parser(chunkStr);
                if (object) {
                    buffer.push(object);
                    onDataReceived.notify(object);
                }
                else {
                    logger_1.logger.warn("ElectronMainLiveProcess::start output was not parsed correctly", command, chunkStr);
                }
            });
            innerProcess.stderr.on("data", err => {
                let errorMessage = err.toString();
                logger_1.logger.error("ElectronMainLiveProcess::start process has reported an issue", errorMessage);
                errorBuffer.push(errorMessage);
            });
            let closeOrExitHandler = (code) => {
                if (fulfilled) {
                    logger_1.logger.warn("ElectronMainLiveProcess::start an exit was triggered after an error was called exit code is", code);
                    return;
                }
                fulfilled = true;
                if (!code && !cancelled) {
                    resolve(buffer);
                }
                else if (cancelled) {
                    reject(translation_1.translation.PROGRESS__ABORTED_BY_THE_USER_TITLE);
                }
                else {
                    reject("".concat(...errorBuffer));
                }
                innerProcess?.removeAllListeners();
                onDataReceived.unsubscribeAll();
            };
            innerProcess.on("exit", closeOrExitHandler);
            innerProcess.on("close", closeOrExitHandler);
            innerProcess.on("finish", closeOrExitHandler);
            innerProcess.on("error", e => {
                let parsedError = types_1.CentralError.parse(e);
                logger_1.logger.error("ElectronMainLiveProcess::start an error has occurred", parsedError);
                if (fulfilled) {
                    return;
                }
                reject(parsedError);
            });
        });
        return {
            onDataReceived: onDataReceived,
            cancel: () => {
                innerProcess.kill();
                cancelled = true;
            },
            result: promise
        };
    }
    async processStartHandler(w, request) {
        let cancelListenerID = 0;
        let isCancelled = false;
        try {
            let process = this.live(request.command, s => s, ...request.args);
            this.processesMap.set(request.uniqueID, process);
            process.onDataReceived.subscribe(d => this.processDataBridge.bridge(w.id, {
                data: d, uniqueID: request.uniqueID
            }));
            cancelListenerID = this.processCancelBridge.subscribe((eventArgs => {
                if (eventArgs.data === request.uniqueID) {
                    isCancelled = true;
                    process.cancel();
                }
            }));
            let result = await process.result;
            return { success: !isCancelled, stdout: result.join(osService_1.osService.newLineSeparator) };
        }
        catch (e) {
            return { success: false, error: types_1.CentralError.parse(e ?? `Command ${request.command} ${request.args.join(" ")} failed`) };
        }
        finally {
            this.processesMap.delete(request.uniqueID);
            cancelListenerID && this.processCancelBridge.unsubscribeByID(cancelListenerID);
        }
    }
}
exports.ElectronMainLiveProcess = ElectronMainLiveProcess;
