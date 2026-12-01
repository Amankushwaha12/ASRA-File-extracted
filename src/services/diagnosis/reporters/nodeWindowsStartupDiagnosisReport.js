"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeWindowsStartupDiagnosisReport = void 0;
const fs = __importStar(require("fs"));
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const translation_1 = require("../../translation/translation");
const osService_1 = require("../../os/osService");
const types_1 = require("../../os/types");
const common_1 = require("./common");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const logger_1 = require("../../log/logger");
const promises_1 = require("fs/promises");
class NodeWindowsStartupDiagnosisReport extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.title = translation_1.translation.WIN_STARTUP_FOLDER_DIAGNOSIS_PROCESS_TITLE;
        this.expectedPath = "%ProgramData%\\Microsoft\\Windows\\Start Menu\\Programs\\Startup";
    }
    async report() {
        let tests = [];
        if (osService_1.osService.osType === types_1.eOSType.windows) {
            tests = [this.isStartupFolderConfiguredWell()];
        }
        return await this.runTests(tests, this.title);
    }
    async isStartupFolderConfiguredWell() {
        let diagnosis = {
            title: translation_1.translation.WIN_STARTUP_FOLDER_DIAGNOSIS_PROCESS_SUBJECT, result: translation_1.translation.DIAGNOSIS_TEST_PASSED,
            success: true
        };
        const expectedRealPath = this.resolveRealPath(this.expectedPath);
        const registryPath = await this.getRegistryStartupFolderPath();
        const registryRealPath = this.resolveRealPath(registryPath);
        if (await this.areStartupFolderLocationsEqual(expectedRealPath, registryRealPath)) {
            if (!await this.isFolderWritable(expectedRealPath)) {
                diagnosis = {
                    ...diagnosis, title: translation_1.translation.WIN_STARTUP_FOLDER_DIAGNOSIS_NOT_WRITABLE_SUBJECT,
                    result: translation_1.translation.DIAGNOSIS_TEST_FAILED, success: false
                };
            }
        }
        else {
            if (process.env.PROGRAMDATA) {
                if (await this.isFolderWritable(expectedRealPath) && await this.isFolderWritable(registryRealPath)) {
                    diagnosis = {
                        ...diagnosis, result: translation_1.translation.DIAGNOSIS_TEST_FAILED, success: false
                    };
                }
                else {
                    diagnosis = {
                        ...diagnosis, title: translation_1.translation.WIN_STARTUP_FOLDER_DIAGNOSIS_NOT_WRITABLE_SUBJECT,
                        result: translation_1.translation.DIAGNOSIS_TEST_FAILED, success: false
                    };
                }
            }
            else {
                diagnosis = {
                    ...diagnosis, result: translation_1.translation.DIAGNOSIS_TEST_FAILED, success: false
                };
            }
        }
        return diagnosis;
    }
    resolveRealPath(path) {
        return path.toLowerCase().replace("%programdata%", (process.env.PROGRAMDATA ?? "").toLowerCase());
    }
    async getRegistryStartupFolderPath() {
        const mainPath = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Explorer\\User Shell Folders";
        const valueName = "Common Startup";
        const cmd = `reg query "${mainPath}" /v "${valueName}"`;
        const regex = /Common Startup\s+REG_EXPAND_SZ\s+(.*)\s*$/;
        try {
            let stdout = await shellProcess_1.shellProcess.start(cmd);
            let match = stdout?.match(regex);
            return (match && match[1]) ?? "";
        }
        catch (e) {
            logger_1.logger.warn("NodeWinStartupDiagnosisReport::areStartupFolderLocationsEqual exception when trying to fetch reg key: ", cmd, e);
            return "";
        }
    }
    async areStartupFolderLocationsEqual(expectedRealPath, registryRealPath) {
        if (!process.env.PROGRAMDATA || process.env.PROGRAMDATA.toLowerCase() !== "c:\\programdata") {
            return false;
        }
        return registryRealPath.toLowerCase() === expectedRealPath.toLowerCase();
    }
    async isFolderWritable(path) {
        return new Promise(resolve => (0, promises_1.access)(path, fs.constants.W_OK)
            .then(() => resolve(true))
            .catch(() => resolve(false)));
    }
}
exports.NodeWindowsStartupDiagnosisReport = NodeWindowsStartupDiagnosisReport;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.WIN_STARTUP_FOLDER_DIAGNOSIS_PROCESS_SUBJECT)
], NodeWindowsStartupDiagnosisReport.prototype, "isStartupFolderConfiguredWell", null);
