"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainAppProgressReporter = void 0;
const electron_1 = require("electron");
const eventHandler_1 = require("../../async/eventHandler");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const common_1 = require("./common");
const common_2 = require("../common");
class ElectronMainAppProgressReporter {
    constructor() {
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.rendererProgressCancel = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.PROGRESS_REPORTER_PROGRESS_CANCEL);
        this.rendererProgressCancel.subscribe(_cancel => this.setProgress(-1, "none"));
        this.onDone = new eventHandler_1.EventHandler();
        this.rendererProgressDone = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.PROGRESS_REPORTER_PROGRESS_DONE);
        this.rendererProgressDone.subscribe(doneEvent => this.setProgress(-1, doneEvent.data.success ? "none" : "error"));
        this.onProgress = new eventHandler_1.EventHandler();
        this.rendererProgress = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.PROGRESS_REPORTER_PROGRESS);
        this.rendererProgress.subscribe(progressEvent => {
            let p = progressEvent.data.progress * .01;
            let mode = "normal";
            if (progressEvent.data.progress === common_2.INDECISIVE_PROGRESS) {
                mode = "indeterminate";
            }
            this.setProgress(p, mode);
        });
    }
    setProgress(progress, _mode) {
        electron_1.BrowserWindow.getAllWindows().forEach(win => win.setProgressBar(progress));
    }
}
exports.ElectronMainAppProgressReporter = ElectronMainAppProgressReporter;
