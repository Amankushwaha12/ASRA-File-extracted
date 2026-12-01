"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeWlsDiagnosisReport = void 0;
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const translation_1 = require("../../translation/translation");
const common_1 = require("./common");
const osService_1 = require("../../os/osService");
const types_1 = require("../../version/types");
const common_2 = require("../../version/common");
const glob_1 = require("glob");
const centralSettings_1 = require("../../configuration/central/centralSettings");
const common_3 = require("../../instl/behaviours/shell/common");
const utils_1 = require("../../utils");
const INFO_XML_VERSION_REGEX = /<version>([0-9.]+)<\/version>/i;
const MAX_INCOMPATIBLE_WLS_MAJOR = 13;
class NodeWlsDiagnosisReport extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.title = translation_1.translation.WLS_DIAGNOSIS_PROCESS_TITLE;
    }
    async report() {
        let tests = [this.isWlsVersionCompatible()];
        return await this.runTests(tests, this.title);
    }
    async isWlsVersionCompatible() {
        const jsonFilenames = await this.getReportVersionsFilenames();
        const repositoryData = await this.readReportVersionsLogs(jsonFilenames);
        let installedWlsVersion = this.getInstalledWlsVersion();
        let latestWlsVersion = this.getLatestWlsVersion(repositoryData);
        let diagnosis = {
            title: (0, utils_1.stringFormat)(translation_1.translation.WLS_DIAGNOSIS_PROCESS_SUBJECT),
            result: translation_1.translation.DIAGNOSIS_TEST_PASSED,
            success: true
        };
        if (installedWlsVersion.major > 0) {
            if (!await this.isWlsCompatible(repositoryData, installedWlsVersion, latestWlsVersion)) {
                diagnosis = {
                    ...diagnosis,
                    result: (0, utils_1.stringFormat)(translation_1.translation.WLS_DIAGNOSIS_PROCESS_INCOMPATIBLE, (0, common_2.versionToString)(installedWlsVersion)), success: false
                };
            }
        }
        else {
            diagnosis = {
                ...diagnosis, title: translation_1.translation.WLS_DIAGNOSIS_PROCESS_NOT_INSTALLED_SUBJECT,
                result: translation_1.translation.DIAGNOSIS_TEST_SKIPPED
            };
        }
        return diagnosis;
    }
    getInstalledWlsVersion() {
        const filename = osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "WavesLocalServer", "WavesLocalServer.bundle", "Contents", "Info.xml");
        let versionString = "0.0.0.0";
        try {
            if (osService_1.osService.existsSync(filename)) {
                const xml = osService_1.osService.readFileSync(filename);
                const matches = INFO_XML_VERSION_REGEX.exec(xml);
                if (matches) {
                    versionString = matches[1];
                }
            }
        }
        catch (e) {
        }
        return (0, common_2.extractVersionFromString)(versionString);
    }
    async getReportVersionsFilenames() {
        const repositoryKeys = new Set([...centralSettings_1.centralSettings.legacyProducts.map(lv => lv.repositoryKey),
            ...centralSettings_1.centralSettings.onlineProducts.map(r => r.repositoryKey)]);
        const result = new Map();
        for (let key of repositoryKeys) {
            const files = await (0, glob_1.glob)(osService_1.osService.concatPath(osService_1.osService.dumpPath, "scan", `report-versions_${key}-*.json`)
                .replace(/\\/g, '/'));
            files.sort();
            if (files.length > 0) {
                result.set(key, files.at(-1));
            }
        }
        return result;
    }
    async readReportVersionsLogs(jsonFilenames) {
        const result = new Map();
        for (let [repositoryKey, file] of jsonFilenames.entries()) {
            const reportedVersionsArray = await osService_1.osService.readJson(file);
            const reportedVersionsData = (0, common_3.parseReportVersionResult)(repositoryKey, reportedVersionsArray);
            result.set(repositoryKey, reportedVersionsData);
        }
        return result;
    }
    areMultiplePluginVersionsInstalled(repositories) {
        let hasPlugins;
        let minCompatibleHasPlugins = false;
        let otherHasPlugins = false;
        for (let [repositoryKey, entries] of repositories.entries()) {
            if (otherHasPlugins && repositoryKey <= MAX_INCOMPATIBLE_WLS_MAJOR) {
                continue;
            }
            hasPlugins = entries.some((entry) => (entry.installedBinary?.major ?? 0) > 0);
            if (hasPlugins && repositoryKey > MAX_INCOMPATIBLE_WLS_MAJOR) {
                minCompatibleHasPlugins = true;
                break;
            }
            else if (hasPlugins) {
                otherHasPlugins = true;
            }
        }
        return minCompatibleHasPlugins && otherHasPlugins;
    }
    getLatestWlsVersion(repositoryData) {
        const latestRepository = Math.max(...repositoryData.keys());
        const entries = repositoryData.get(latestRepository);
        const wlsInfo = entries.find(entry => entry.iid.includes("WavesLocalServer"));
        return wlsInfo?.latestBinary ?? new types_1.Version(0, 0, 0, 0);
    }
    async isWlsCompatible(repositoryData, installedWlsVersion, latestWlsVersion) {
        let result = true;
        if (this.areMultiplePluginVersionsInstalled(repositoryData)) {
            result = (0, common_2.compareVersions)(installedWlsVersion, latestWlsVersion) >= 0;
        }
        return result;
    }
}
exports.NodeWlsDiagnosisReport = NodeWlsDiagnosisReport;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.WLS_DIAGNOSIS_PROCESS_SUBJECT)
], NodeWlsDiagnosisReport.prototype, "isWlsVersionCompatible", null);
