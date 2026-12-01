"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeWaveShellDiagnosisReport = void 0;
const common_1 = require("./common");
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const translation_1 = require("../../translation/translation");
const osService_1 = require("../../os/osService");
const types_1 = require("../../os/types");
const path_1 = require("path");
const locations = {
    [types_1.eOSType.mac]: [
        "/Library/Audio/Plug-Ins/Components",
        "/Library/Audio/Plug-Ins/VST",
        "/Library/Audio/Plug-Ins/VST3",
        "/Library/Application Support/Digidesign/Plugins",
        "/Library/Application Support/Avid/Audio/Plug-Ins",
        "/Library/Audio/Plug-Ins/WPAPI"
    ],
    [types_1.eOSType.windows]: [
        "C:\\Program Files\\VSTPlugins",
        "C:\\Program Files\\Common Files\\Avid\\Audio\\Plug-ins",
        "C:\\Program Files\\Common Files\\VST3",
        "C:\\Program Files (x86)\\VSTPlugins",
        "C:\\Program Files (x86)\\Common Files\\DigiDesign\\DAE\\Plug-Ins",
        "C:\\Program Files (x86)\\Common Files\\VST3",
        "C:\\Program Files (x86)\\Common Files\\WPAPI"
    ]
};
class NodeWaveShellDiagnosisReport extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.title = translation_1.translation.WAVESHELL_DIAGNOSIS_PROCESS_TITLE;
    }
    async report() {
        let waveShells = await this.findWaveShells(locations[osService_1.osService.osType]);
        let tests = [];
        for (let [location, files] of waveShells) {
            files.length > 0 && tests.push(this.waveShells(location, files));
        }
        if (tests.length === 0) {
            return [{
                    title: "",
                    result: translation_1.translation.WAVESHELL_DIAGNOSIS_PROCESS_NONE_FOUND,
                    success: false
                }];
        }
        return await this.runTests(tests, this.title);
    }
    async waveShells(location, files) {
        return {
            title: location,
            result: `\n${files.join("\n")}`,
            success: true
        };
    }
    async findWaveShells(locations) {
        let result = new Map();
        for (let location of locations) {
            let files = await osService_1.osService.search(`${location}/WaveShell*`, `${location}/Waves *`);
            result.set(location, files.map(file => (0, path_1.basename)(file)));
        }
        return result;
    }
}
exports.NodeWaveShellDiagnosisReport = NodeWaveShellDiagnosisReport;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.WAVESHELL_DIAGNOSIS_PROCESS_SUBJECT)
], NodeWaveShellDiagnosisReport.prototype, "waveShells", null);
