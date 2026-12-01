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
const os = __importStar(require("os"));
const lodash_1 = require("lodash");
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const common_1 = require("./common");
const translation_1 = require("../../translation/translation");
const osService_1 = require("../../os/osService");
const types_1 = require("../../os/types");
const logger_1 = require("../../log/logger");
const common_2 = require("../../version/common");
class RequirementsDiagnosisReport extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.title = translation_1.translation.REQUIREMENTS_DIAGNOSIS_PROCESS_TITLE;
        const filename = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", "requirements.json");
        this.minRequirements = JSON.parse(osService_1.osService.readFileSync(filename));
        this.sysInfo = { Cpu: "", Memory: 0, Os: "" };
    }
    async report() {
        await this.setSystemInfo();
        return await this.compareRequirementByVersion();
    }
    async compareRequirementByVersion() {
        let result = [];
        for (let versionReq of this.minRequirements) {
            result.push(await this.compareRequirement("Cpu", versionReq));
            result.push(await this.compareRequirement("Os", versionReq));
            result.push(await this.compareRequirement("Memory", versionReq));
        }
        return result;
    }
    async compareRequirement(requirement, versionReq) {
        let diagnosis = {
            title: `VERSION ${versionReq.version}: `,
            success: false,
            result: translation_1.translation.DIAGNOSIS_TEST_FAILED
        };
        let minOsReq = versionReq.mac;
        if (osService_1.osService.osType === types_1.eOSType.windows) {
            minOsReq = versionReq.win;
        }
        switch (requirement) {
            case 'Cpu':
                diagnosis = {
                    ...diagnosis,
                    title: diagnosis.title + ` checking ${requirement}, has one of the following cpu: ${minOsReq.Cpu.value} `,
                    result: `Your system cpu is ${this.sysInfo.Cpu}`
                };
                for (let allowedCpu in minOsReq.Cpu.value) {
                    if (this.sysInfo.Cpu.includes(allowedCpu)) {
                        diagnosis = { ...diagnosis, success: true };
                        return diagnosis;
                    }
                }
                break;
            case "Os":
                diagnosis = {
                    ...diagnosis,
                    title: diagnosis.title + ` checking ${requirement} version to one of the following: ${minOsReq.Os.value} `,
                    result: ` Your os version is: ${this.sysInfo.Os}  `,
                    success: true
                };
                let maxOsVersionAllowed = (0, lodash_1.max)(minOsReq.Os.value);
                let minOsVersionAllowed = (0, lodash_1.min)(minOsReq.Os.value);
                if (this.sysInfo.Os > maxOsVersionAllowed || this.sysInfo.Os < minOsVersionAllowed) {
                    diagnosis = { ...diagnosis, success: true };
                    return diagnosis;
                }
                break;
            case "Memory":
                diagnosis = {
                    ...diagnosis,
                    title: diagnosis.title + ` checking ${requirement}, at least ${minOsReq.Memory.value} GB RAM `,
                    result: ` Your memory capacity is ${this.sysInfo.Memory}`
                };
                if (this.sysInfo.Memory >= (0, lodash_1.toNumber)(minOsReq.Memory.value)) {
                    diagnosis = { ...diagnosis, success: true };
                    return diagnosis;
                }
                break;
            default:
                logger_1.logger.warn("could not found requirement ", requirement);
                break;
        }
        return diagnosis;
    }
    async setSystemInfo() {
        let cpu = osService_1.osService.metadata.cpuModel;
        let osVersion = (0, common_2.versionToString)(osService_1.osService.osVersion);
        let memory = os.totalmem() / (1 << 30);
        this.sysInfo = { Memory: memory, Os: osVersion, Cpu: cpu };
    }
}
exports.default = RequirementsDiagnosisReport;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => "System requirements")
], RequirementsDiagnosisReport.prototype, "compareRequirement", null);
