"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeVmDiagnosisReport = void 0;
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const translation_1 = require("../../translation/translation");
const osService_1 = require("../../os/osService");
const types_1 = require("../../os/types");
const common_1 = require("./common");
const shellProcess_1 = require("../../externalProcess/shellProcess");
class NodeVmDiagnosisReport extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.title = translation_1.translation.VM_DIAGNOSIS_PROCESS_TITLE;
    }
    async report() {
        let tests = [];
        if (osService_1.osService.osType === types_1.eOSType.windows) {
            tests = [this.isHyperVRunning()];
        }
        return await this.runTests(tests, this.title);
    }
    async isHyperVRunning() {
        let diagnosis = {
            title: translation_1.translation.VM_HYPER_V_SERVICE_DIAGNOSIS_PROCESS_SUBJECT, result: translation_1.translation.DIAGNOSIS_TEST_PASSED,
            success: true
        };
        if (await this.isServiceRunning("vmcompute")) {
            diagnosis = {
                ...diagnosis, result: translation_1.translation.DIAGNOSIS_TEST_FAILED, success: false
            };
        }
        return diagnosis;
    }
    async isServiceRunning(serviceName) {
        try {
            let stdout = await shellProcess_1.shellProcess.start(`tasklist /SVC | findstr ${serviceName}`);
            return stdout?.toLocaleLowerCase().startsWith(serviceName.toLocaleLowerCase());
        }
        catch (e) {
            return false;
        }
    }
}
exports.NodeVmDiagnosisReport = NodeVmDiagnosisReport;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.VM_HYPER_V_SERVICE_DIAGNOSIS_PROCESS_SUBJECT)
], NodeVmDiagnosisReport.prototype, "isHyperVRunning", null);
