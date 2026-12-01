"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeFontsDiagnosisReport = void 0;
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const common_1 = require("./common");
const translation_1 = require("../../translation/translation");
const utils_1 = require("../../utils");
const font_list_1 = require("font-list");
const REQUIRED_FONTS = ["Arial", "Tahoma"];
class NodeFontsDiagnosisReport extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.title = translation_1.translation.FONT_DIAGNOSIS_PROCESS_TITLE;
    }
    async report() {
        let tests = [
            this.installedAndEnabled()
        ];
        return await this.runTests(tests, this.title);
    }
    async installedAndEnabled() {
        let diagnosis = {
            title: translation_1.translation.FONT_DIAGNOSIS_PROCESS_SUBJECT,
            success: true, result: translation_1.translation.DIAGNOSIS_TEST_PASSED
        };
        return new Promise((resolve, reject) => {
            (0, font_list_1.getFonts)().then(fonts => {
                if (REQUIRED_FONTS.every(font => fonts.includes(font))) {
                    resolve(diagnosis);
                }
                else {
                    let missingFonts = REQUIRED_FONTS
                        .filter(f => !fonts.includes(f))
                        .map(f => `"${f}"`)
                        .join(", ");
                    diagnosis = { ...diagnosis,
                        success: false,
                        result: (0, utils_1.stringFormat)(translation_1.translation.FONT_DIAGNOSIS_PROCESS_MISSING, missingFonts)
                    };
                    resolve(diagnosis);
                }
            }).catch(err => {
                diagnosis = { ...diagnosis,
                    success: false,
                    result: (0, utils_1.stringFormat)(translation_1.translation.FONT_DIAGNOSIS_PROCESS_NO_INFO, err.toString())
                };
                resolve(diagnosis);
            });
        });
    }
}
exports.NodeFontsDiagnosisReport = NodeFontsDiagnosisReport;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.FONT_DIAGNOSIS_PROCESS_SUBJECT)
], NodeFontsDiagnosisReport.prototype, "installedAndEnabled", null);
