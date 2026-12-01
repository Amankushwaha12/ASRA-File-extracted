"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiagnosisMainBehaviour = void 0;
const lodash_1 = require("lodash");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
const types_1 = require("../types");
const types_2 = require("../../types");
const eventHandler_1 = require("../../async/eventHandler");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const common_1 = require("../../async/bridge/common");
class DiagnosisMainBehaviour {
    constructor(reportClasses) {
        this.reportClasses = reportClasses;
        this.onProgress = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.diagnoseRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(types_1.DIAGNOSE_CHANNEL_NAME, (_window) => this.diagnose());
        this.diagnosisProgress = new electronMainEventBridge_1.ElectronMainEventBridge(types_1.DIAGNOSE_PROGRESS_CHANNEL_NAME);
        this.diagnoseOnDoneBridge = new electronMainEventBridge_1.ElectronMainEventBridge(types_1.DIAGNOSE_ON_DONE_CHANNEL_NAME);
        this.onProgress.subscribe((d) => this.diagnosisProgress.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, d));
        this.onDone.subscribe((d) => this.diagnoseOnDoneBridge.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, d));
    }
    async diagnose() {
        let result = { description: "", duration: 0, success: true, title: "" };
        let reports = [];
        try {
            for (let i in this.reportClasses) {
                let diagnosisReporter = this.safeCreateReporter(this.reportClasses[i]);
                if (diagnosisReporter) {
                    diagnosisReporter.onProgress.subscribe((d) => {
                        this.onProgress.notify({
                            ...d, progress: d.progress / this.reportClasses.length + (0, lodash_1.toNumber)(i) * 100 / this.reportClasses.length
                        });
                    });
                    try {
                        reports.push({
                            tests: await diagnosisReporter.report(), title: diagnosisReporter.title
                        });
                    }
                    catch (e) {
                        reports.push({
                            tests: [{
                                    title: this.reportClasses[i].name, success: false, result: types_2.CentralError.parse(e).message
                                }],
                            title: diagnosisReporter.title
                        });
                    }
                }
                else {
                    reports.push({
                        tests: [{ title: "", success: false, result: "was not able to run " }], title: this.reportClasses[i].name
                    });
                }
            }
        }
        catch (e) {
            result = { ...result, error: types_2.CentralError.parse(e), success: false };
        }
        finally {
            this.onDone.notify(result);
        }
        return reports;
    }
    safeCreateReporter(ReporterClass) {
        try {
            return new ReporterClass();
        }
        catch (e) {
            return null;
        }
    }
}
exports.DiagnosisMainBehaviour = DiagnosisMainBehaviour;
