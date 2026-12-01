"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
const promises_1 = require("fs/promises");
const path_1 = require("path");
const os_1 = require("os");
const common_1 = require("./common");
const translation_1 = require("../../translation/translation");
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const osService_1 = require("../../os/osService");
const types_1 = require("../../os/types");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const elevatedProcess_1 = require("../../externalProcess/elevatedProcess");
class NodeHelperDiagnosisReporter extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.title = translation_1.translation.HELPER_DIAGNOSIS_PROCESS_TITLE;
    }
    async report() {
        let result = [];
        if (osService_1.osService.osType !== types_1.eOSType.mac) {
            return result;
        }
        let tests = [this.reportHelperInstalled(), this.reportHelperEnabled(), this.reportHelperWorkingCorrectly()];
        result = await this.runTests(tests, this.title);
        return result;
    }
    async reportHelperInstalled() {
        let diagnosis = {
            title: translation_1.translation.HELPER_DIAGNOSIS_PROCESS_DIAGNOSED_IS_INSTALLED, result: translation_1.translation.DIAGNOSIS_TEST_PASSED,
            success: true
        };
        if (!await osService_1.osService.exists('/Library/PrivilegedHelperTools/com.waves.central.InstlHelper')) {
            diagnosis = {
                ...diagnosis, result: translation_1.translation.DIAGNOSIS_TEST_FAILED, success: false
            };
        }
        return diagnosis;
    }
    async reportHelperEnabled() {
        let diagnosis = {
            title: translation_1.translation.HELPER_DIAGNOSIS_PROCESS_DIAGNOSED_IS_ENABLED, result: translation_1.translation.DIAGNOSIS_TEST_PASSED,
            success: true
        };
        let procResult = await shellProcess_1.shellProcess.start("launchctl print-disabled system");
        if (procResult && /com.waves.central.InstlHelper.+true/i.test(procResult)) {
            diagnosis = {
                ...diagnosis, result: translation_1.translation.DIAGNOSIS_TEST_FAILED, success: false
            };
        }
        return diagnosis;
    }
    async reportHelperWorkingCorrectly() {
        let diagnosis = {
            title: translation_1.translation.HELPER_DIAGNOSIS_PROCESS_DIAGNOSED_IS_EXECUTING, result: '',
            success: true
        };
        let testScript = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", "helperTest.sh");
        let tempFolderName = await (0, promises_1.mkdtemp)((0, path_1.join)((0, os_1.tmpdir)(), "central-ut-"));
        let tempFiles = [(0, path_1.join)(tempFolderName, "testHelperOne.txt"), (0, path_1.join)(tempFolderName, "testHelperTwo.txt")];
        let command = `${process.env.SHELL} '${testScript}' '${tempFiles[0]}' '${tempFiles[1]}' `;
        try {
            await elevatedProcess_1.elevatedProcess.start(command);
            if (!osService_1.osService.existsSync(tempFiles[0]) || !osService_1.osService.existsSync(tempFiles[1])) {
                diagnosis = {
                    ...diagnosis, result: translation_1.translation.DIAGNOSIS_TEST_FAILED, success: false
                };
            }
            else {
                diagnosis = { ...diagnosis, result: translation_1.translation.DIAGNOSIS_TEST_PASSED };
            }
        }
        finally {
            tempFiles.forEach(tf => osService_1.osService.deleteSync(tf));
            if (tempFolderName.includes("central")) {
                await shellProcess_1.shellProcess.start(`rm -Rf "${tempFolderName}"`);
            }
        }
        return diagnosis;
    }
}
exports.default = NodeHelperDiagnosisReporter;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.HELPER_DIAGNOSIS_PROCESS_DIAGNOSED_IS_INSTALLED)
], NodeHelperDiagnosisReporter.prototype, "reportHelperInstalled", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.HELPER_DIAGNOSIS_PROCESS_DIAGNOSED_IS_ENABLED)
], NodeHelperDiagnosisReporter.prototype, "reportHelperEnabled", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.HELPER_DIAGNOSIS_PROCESS_DIAGNOSED_IS_EXECUTING)
], NodeHelperDiagnosisReporter.prototype, "reportHelperWorkingCorrectly", null);
