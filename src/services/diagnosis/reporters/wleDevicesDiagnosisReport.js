"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
const glob_1 = require("glob");
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const common_1 = require("./common");
const translation_1 = require("../../translation/translation");
const wleService_1 = require("../../wle/wleService");
const types_1 = require("../../devices/types");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const types_2 = require("../../os/types");
const osService_1 = require("../../os/osService");
const utils_1 = require("../../utils");
const logger_1 = require("../../log/logger");
const common_2 = require("../../version/common");
const WLE_BUNDLE_NAME = "WavesLicenseEngine.bundle";
class WleDevicesDiagnosisReport extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.title = translation_1.translation.WLE_GET_DEVICES_DIAGNOSIS_PROCESS_TITLE;
    }
    async report() {
        let tests = [this.getWleVersions(), this.wleFindComputerDevice(), this.doWleRecognizeAllRelevantDevices()];
        return await this.runTests(tests, this.title);
    }
    async getWleVersions() {
        let result = {
            title: translation_1.translation.WLE_VERSION_DIAGNOSIS_PROCESS_SUBJECT, result: translation_1.translation.DIAGNOSIS_TEST_FAILED,
            success: false
        };
        const wleLocations = [
            { path: osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "bin", WLE_BUNDLE_NAME), name: "Waves Central" },
            { path: osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Modules", WLE_BUNDLE_NAME), name: "Modules" }
        ];
        let report = [""];
        for (const location of wleLocations) {
            try {
                const version = await wleService_1.wleService.getVersion(location.path);
                report.push(`${location.name}: ${(0, common_2.versionToString)(version)}`);
            }
            catch (error) {
                logger_1.logger.error(`${this.constructor.name}::getWleVersions error on wleService.getVersion: ${error}, WLE location: ${location}`);
                return result;
            }
        }
        return { ...result, result: report.join("\n"), success: true };
    }
    async wleFindComputerDevice() {
        let result = {
            title: translation_1.translation.WLE_GET_DEVICES_DIAGNOSIS_PROCESS_SUBJECT, result: translation_1.translation.DIAGNOSIS_TEST_FAILED,
            success: false
        };
        let devices = await wleService_1.wleService.getDevices();
        for (let device of devices) {
            if (device.type === types_1.eDeviceType.computer) {
                result = { ...result, result: translation_1.translation.DIAGNOSIS_TEST_PASSED, success: true };
            }
        }
        return result;
    }
    async getUSBDiskNamesMAC() {
        let result = [];
        let disksInfo = await shellProcess_1.shellProcess.start("diskutil list");
        let pattern = /.*\(external, physical\):.*/g;
        let matches = [...disksInfo.matchAll(pattern)];
        for (let match of matches) {
            result.push(match[0].split(" ")[0]);
        }
        return result;
    }
    async getUsbDevicesPath() {
        let result = [];
        let stdout = "";
        if (osService_1.osService.osType === types_2.eOSType.mac) {
            let diskNames = await this.getUSBDiskNamesMAC();
            stdout = await shellProcess_1.shellProcess.start("df -h");
            for (let line of stdout.split(osService_1.osService.newLineSeparator)) {
                for (let diskName of diskNames) {
                    if (line.includes(diskName)) {
                        result.push(line.split(" ").pop());
                    }
                }
            }
        }
        else {
            stdout = await shellProcess_1.shellProcess.start("powershell.exe -command \"Get-CimInstance Win32_LogicalDisk | Select-Object Description, DeviceID\"");
            let lines = stdout.split(osService_1.osService.newLineSeparator);
            for (let line of lines) {
                if (line.includes("Removable Disk")) {
                    result.push(line.split(" ").filter(l => l && l !== "\r").pop());
                }
            }
        }
        return result;
    }
    async doWleRecognizeAllRelevantDevices() {
        let result = {
            title: translation_1.translation.WLE_RECOGNIZE_ALL_USB_DEVICES_SUBJECT,
            result: translation_1.translation.DIAGNOSIS_TEST_FAILED,
            success: false
        };
        let allWleDevice = await wleService_1.wleService.getDevices();
        let licensePath = "/Waves/Licenses/";
        let usbPathsFromOs = await this.getUsbDevicesPath();
        let externalVolumesWle = new Set(allWleDevice.filter((device) => device.type === types_1.eDeviceType.external)
            .map(device => osService_1.osService.concatPath(device.path, licensePath)));
        let notFoundDevices = [];
        for (let usbPath of usbPathsFromOs) {
            let assumedPath = osService_1.osService.concatPath(usbPath, licensePath);
            if ((0, glob_1.globSync)((0, utils_1.globPatternFixer)(`${assumedPath}*.wle`)).length > 0) {
                if (!externalVolumesWle.has(assumedPath)) {
                    notFoundDevices.push(assumedPath);
                }
            }
        }
        if (notFoundDevices.length === 0) {
            result = {
                ...result,
                result: `${translation_1.translation.DIAGNOSIS_TEST_PASSED}, wle was able to detect all devices `,
                success: true
            };
        }
        else {
            result = {
                ...result, result: `${translation_1.translation.DIAGNOSIS_TEST_FAILED}, wle failed to detect the following: ${notFoundDevices}   `
            };
        }
        return result;
    }
}
exports.default = WleDevicesDiagnosisReport;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.WLE_VERSION_DIAGNOSIS_PROCESS_SUBJECT)
], WleDevicesDiagnosisReport.prototype, "getWleVersions", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.WLE_GET_DEVICES_DIAGNOSIS_PROCESS_SUBJECT)
], WleDevicesDiagnosisReport.prototype, "wleFindComputerDevice", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.WLE_RECOGNIZE_ALL_USB_DEVICES_SUBJECT)
], WleDevicesDiagnosisReport.prototype, "doWleRecognizeAllRelevantDevices", null);
