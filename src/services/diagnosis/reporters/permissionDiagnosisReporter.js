"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
const common_1 = require("./common");
const eventHandler_1 = require("../../async/eventHandler");
const types_1 = require("../../async/types");
const utils_1 = require("../../utils");
const translation_1 = require("../../translation/translation");
const common_2 = require("../../centralProcesses/common");
const osService_1 = require("../../os/osService");
const permissionFixerLink = " <a href=\"waves-central://navigate/settings\" target=\"_blank\"> run permission fixer</a>";
class PermissionDiagnosisReporter {
    constructor() {
        this.title = translation_1.translation.PERMISSION_DIAGNOSIS_PROCESS_TITLE;
        this.onProgress = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
    }
    async report() {
        let result = [];
        let pathsProcessed = 0;
        let paths = [...await (0, common_2.getPathsToValidate)(), ...PermissionDiagnosisReporter.getUserPaths()];
        let pathTestResult = { result: "", title: "", success: true };
        for (let pathToValidate of paths) {
            pathTestResult = {
                ...pathTestResult,
                title: (0, utils_1.stringFormat)(translation_1.translation.PERMISSION_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT, pathToValidate.path)
            };
            if (!await osService_1.osService.isPathWritable(pathToValidate.path)) {
                pathTestResult = {
                    ...pathTestResult, success: false, result: translation_1.translation.DIAGNOSIS_TEST_FAILED
                };
            }
            else {
                pathTestResult = { ...pathTestResult, success: true, result: translation_1.translation.DIAGNOSIS_TEST_PASSED };
            }
            result.push(pathTestResult);
            await (0, utils_1.sleep)(30);
            this.onProgress.notify({
                progress: pathsProcessed * 100 / paths.length, title: this.title, status: types_1.eProgressStatus.running, description: "",
                canBeCancelled: types_1.eProgressCanBeCancelled.no
            });
            pathsProcessed++;
        }
        return result;
    }
    static getUserPaths() {
        return [{ path: osService_1.osService.desktopPath }, { path: osService_1.osService.documentsPath }, { path: osService_1.osService.homePath }, { path: osService_1.osService.dumpPath }];
    }
}
exports.default = PermissionDiagnosisReporter;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.PERMISSION_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT)
], PermissionDiagnosisReporter.prototype, "report", null);
