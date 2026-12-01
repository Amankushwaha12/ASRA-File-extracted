"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeLicensingAndNetworkDiagnosisReport = void 0;
const glob_1 = require("glob");
const path_1 = require("path");
const common_1 = require("./common");
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const translation_1 = require("../../translation/translation");
const wleService_1 = require("../../wle/wleService");
const types_1 = require("../../devices/types");
const osService_1 = require("../../os/osService");
const logger_1 = require("../../log/logger");
const types_2 = require("../../types");
const utils_1 = require("../../utils");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const types_3 = require("../../os/types");
const promiseFactory_1 = require("../../async/promiseFactory");
const instlYaml_1 = require("../../instl/behaviours/shell/yaml/instlYaml");
var eNetworkQuality;
(function (eNetworkQuality) {
    eNetworkQuality["noNetwork"] = "No network";
    eNetworkQuality["low"] = "Low";
    eNetworkQuality["medium"] = "Medium";
    eNetworkQuality["high"] = "High";
})(eNetworkQuality || (eNetworkQuality = {}));
const TIMEOUT_FOR_NETWORK_QUALITY_TEST = 50000;
const PING_MS_HIGH_QUALITY = 50;
const PING_MS_MEDIUM_QUALITY = 100;
class NodeLicensingAndNetworkDiagnosisReport extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.uniqueLoggedDevices = new Map();
        this.title = translation_1.translation.LICENSING_AND_NETWORK_DIAGNOSIS_PROCESS_TITLE;
    }
    async report() {
        const wleBinaryPath = wleService_1.wleService.getWleBinaryPath();
        if (await osService_1.osService.exists(wleBinaryPath)) {
            let devices = await wleService_1.wleService.getDevices();
            this.setLoggedDevices();
            let tests = [
                this.lastAcceptableMacAddress(),
                this.networkAdapters(),
                this.networkQuality(),
                this.firewallStatus(),
                this.proxyStatus(),
                this.curlVersion(),
                this.changedMacAdrDiagnosis(this.uniqueLoggedDevices),
                this.isRandomHardwareAddressOn(devices),
                this.licenseFileLocations(devices)
            ];
            if (osService_1.osService.osType === types_3.eOSType.windows) {
                tests.push(this.bbrv2NetworkEnabled());
            }
            return await this.runTests(tests, this.title);
        }
        else {
            return [{
                    title: translation_1.translation.WLE_DIAGNOSIS_PROCESS_DIAGNOSED_NO_WLE_SUBJECT,
                    result: (0, utils_1.stringFormat)(translation_1.translation.WLE_DIAGNOSIS_PROCESS_DIAGNOSED_NO_WLE, wleBinaryPath),
                    success: false
                }];
        }
    }
    async lastAcceptableMacAddress() {
        let diagnosis = {
            title: translation_1.translation.LAST_MAC_ADDRESS_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT,
            result: '',
            success: true
        };
        const fileLocation = osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Licenses", "LastAcceptableMacAddress.txt");
        let address = "";
        if (await osService_1.osService.exists(fileLocation)) {
            address = await osService_1.osService.readFile(fileLocation);
        }
        if (address) {
            diagnosis = { ...diagnosis, result: address };
        }
        else {
            diagnosis = { ...diagnosis, result: translation_1.translation.DIAGNOSIS_TEST_FAILED, success: false };
        }
        return diagnosis;
    }
    async networkAdapters() {
        let diagnosis = {
            title: translation_1.translation.NETWORK_ADAPTERS_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT,
            result: '',
            success: true
        };
        let result = "";
        let adapters = [];
        try {
            if (osService_1.osService.osType === types_3.eOSType.mac) {
                adapters = await this.getNetworkAdaptersMac();
            }
            else {
                adapters = await this.getNetworkAdaptersWindows();
            }
            result = adapters
                .filter(adapter => adapter.mac)
                .map(adapter => (0, utils_1.stringFormat)(translation_1.translation.NETWORK_ADAPTERS_DIAGNOSIS_PROCESS_ADAPTER_STRING, adapter.name, adapter.mac))
                .join("\n");
            diagnosis = { ...diagnosis, result: `\n${result}` };
        }
        catch (e) {
            diagnosis = { ...diagnosis, success: false, result: e };
        }
        return diagnosis;
    }
    async getNetworkAdaptersMac() {
        const ADAPTER_NAME_REGEX = /(.*):$/;
        const MAC_ADDRESS_REGEX = /MAC Address: ([A-Za-z0-9:]+)/;
        let adapters = [];
        let stdout = await shellProcess_1.shellProcess.start("system_profiler SPNetworkDataType");
        let lines = (0, utils_1.stringToLines)(stdout)
            .slice(1)
            .map(line => line.trim());
        lines.forEach((line, index) => {
            let prevLine = (index > 0) ? lines[index - 1] : "";
            let nextLine = (index < lines.length - 1) ? lines[index + 1] : "";
            let matches;
            if (prevLine === "" && nextLine === "") {
                matches = ADAPTER_NAME_REGEX.exec(line);
                matches && adapters.push({ "name": matches[1], "mac": "" });
            }
            else {
                matches = MAC_ADDRESS_REGEX.exec(line);
                matches && (adapters[adapters.length - 1].mac = matches[1]);
            }
        });
        return adapters;
    }
    async getNetworkAdaptersWindows() {
        const ADAPTER_NAME_REGEX = /Description.*: (.*)/;
        const MAC_ADDRESS_REGEX = /Physical Address.*([A-Za-z0-9-]{17})/;
        let adapters = [];
        let stdout = await shellProcess_1.shellProcess.start("ipconfig /all");
        let lines = (0, utils_1.stringToLines)(stdout);
        for (let line of lines) {
            let matches;
            if (ADAPTER_NAME_REGEX.test(line)) {
                matches = ADAPTER_NAME_REGEX.exec(line);
                matches && adapters.push({ "name": matches[1], "mac": "" });
            }
            else if (MAC_ADDRESS_REGEX.exec(line)) {
                matches = MAC_ADDRESS_REGEX.exec(line);
                matches && (adapters[adapters.length - 1].mac = matches[1]);
            }
        }
        return adapters;
    }
    async proxyStatus() {
        let diagnosis = {
            title: translation_1.translation.PROXY_STATUS_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT,
            result: translation_1.translation.DIAGNOSIS_TEST_PASSED,
            success: true
        };
        try {
            if (osService_1.osService.osType === types_3.eOSType.mac) {
                let stdout = await shellProcess_1.shellProcess.start(`networksetup -listallnetworkservices`);
                const lines = (0, utils_1.stringToLines)(stdout.trim());
                const services = lines.filter(line => !line.includes('*'));
                for (let service of services) {
                    stdout = await shellProcess_1.shellProcess.start(`networksetup -getwebproxy "${service}"`);
                    if (stdout.startsWith("Enabled: Yes")) {
                        diagnosis = {
                            ...diagnosis,
                            result: translation_1.translation.DIAGNOSIS_TEST_FAILED,
                            success: false
                        };
                        break;
                    }
                }
            }
            else {
                let stdout = await shellProcess_1.shellProcess.start('reg query "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings" /v ProxyEnable');
                const lines = (0, utils_1.stringToLines)(stdout);
                const enableLine = lines.find(line => line.includes('ProxyEnable'));
                if (enableLine && enableLine.includes('REG_DWORD') && enableLine.includes('0x1')) {
                    diagnosis = {
                        ...diagnosis,
                        result: translation_1.translation.DIAGNOSIS_TEST_FAILED,
                        success: false
                    };
                }
            }
        }
        catch (e) {
            diagnosis = {
                ...diagnosis,
                result: translation_1.translation.DIAGNOSIS_TEST_FAILED,
                success: false
            };
            logger_1.logger.warn("NodeLicensingAndNetworkDiagnosisReport::proxyStatus exception: ", e);
        }
        return diagnosis;
    }
    async curlVersion() {
        let diagnosis = {
            title: translation_1.translation.CURL_VERSION_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT,
            result: "",
            success: true
        };
        try {
            const curlPath = await instlYaml_1.InstlYaml.getCurlExecutablePath();
            const stdout = await shellProcess_1.shellProcess.start(`"${curlPath}" --version`);
            const firstLine = ((0, utils_1.stringToLines)(stdout)[0] ?? stdout.trim()).trim();
            diagnosis = {
                ...diagnosis,
                result: `${firstLine} (${curlPath})`
            };
        }
        catch (e) {
            logger_1.logger.warn("NodeLicensingAndNetworkDiagnosisReport::curlVersion exception: ", e);
            diagnosis = {
                ...diagnosis,
                result: translation_1.translation.DIAGNOSIS_TEST_FAILED,
                success: false
            };
        }
        return diagnosis;
    }
    async licenseFileLocations(devices) {
        let diagnosis = {
            title: translation_1.translation.LICENSE_FILES_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT,
            result: '',
            success: true
        };
        let result;
        let success = true;
        let licenseFileFound = false;
        const promises = devices.map(async (device) => {
            const licenseFiles = await osService_1.osService.search(osService_1.osService.concatPath(device.licenseLocation, '*.wle'), osService_1.osService.concatPath(device.licenseLocation, '*.wle.out'));
            if (licenseFiles.length > 0) {
                licenseFileFound = true;
                return licenseFiles
                    .map(file => {
                    let out = file.endsWith("out");
                    success &&= !out;
                    return (out)
                        ? (0, utils_1.stringFormat)(translation_1.translation.LICENSE_FILES_DIAGNOSIS_PROCESS_DIAGNOSED_OUT, file, device.name)
                        : (0, utils_1.stringFormat)(translation_1.translation.LICENSE_FILES_DIAGNOSIS_PROCESS_DIAGNOSED_FOUND, file, device.name);
                })
                    .join(";\n");
            }
            else {
                return (0, utils_1.stringFormat)(translation_1.translation.LICENSE_FILES_DIAGNOSIS_PROCESS_DIAGNOSED_NOT_FOUND, device.licenseLocation, device.name);
            }
        });
        result = await (0, promiseFactory_1.whenAll)(promises);
        success &&= licenseFileFound;
        diagnosis = {
            ...diagnosis, result: `\n${result.join(";\n")}`, success
        };
        return diagnosis;
    }
    async changedMacAdrDiagnosis(loggedDevices) {
        let diagnosis = {
            title: translation_1.translation.MAC_ADDRESS_CHANGE_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT, result: translation_1.translation.DIAGNOSIS_TEST_PASSED,
            success: true
        };
        for (const [deviceType, ids] of loggedDevices) {
            if (ids.size > 1) {
                let registeredDevices = [...ids.values()];
                diagnosis = {
                    ...diagnosis, result: (0, utils_1.stringFormat)(translation_1.translation.MAC_ADDRESS_CHANGE_DIAGNOSIS_PROCESS_DIAGNOSED_SUGGEST, deviceType, registeredDevices.join(" , ")),
                    success: false
                };
            }
        }
        return diagnosis;
    }
    async isRandomHardwareAddressOn(devices) {
        let diagnosis = {
            title: translation_1.translation.RANDOM_HARDWARE_ADDRESS_ON_DIAGNOSED_SUBJECT, result: translation_1.translation.DIAGNOSIS_TEST_PASSED,
            success: true
        };
        for (let device of devices) {
            if (device.status === types_1.eDeviceStatus.unsupportedForActivation) {
                diagnosis = {
                    ...diagnosis, result: (0, utils_1.stringFormat)(translation_1.translation.RANDOM_HARDWARE_ADDRESS_ON_DIAGNOSED_SUGGEST, device.type.toString()),
                    success: false
                };
            }
        }
        return diagnosis;
    }
    setLoggedDevices() {
        const wleLogFiles = (0, glob_1.globSync)((0, utils_1.globPatternFixer)((0, path_1.join)(osService_1.osService.dumpPath, "wle.*")));
        let matches;
        let curDevice;
        let curInstance = new Set;
        for (let wleLogFile of wleLogFiles) {
            let content = osService_1.osService.readFileSync(wleLogFile).replaceAll("\n", "\r\n");
            let pattern = /\[\{"device_id":.*}]/g;
            while ((matches = pattern.exec(content)) != null) {
                try {
                    curDevice = JSON.parse(matches[0])[0];
                    if (this.uniqueLoggedDevices.get(curDevice.device_type)) {
                        curInstance = this.uniqueLoggedDevices.get(curDevice.device_type);
                    }
                    curInstance.add(curDevice.device_id);
                    this.uniqueLoggedDevices.set(curDevice?.device_type, curInstance);
                }
                catch (err) {
                    logger_1.logger.warn("MacAddressesDiagnosisReport::setLoggedDevice error", types_2.CentralError.parse(err));
                }
            }
        }
    }
    async networkQuality() {
        let diagnosis = {
            title: translation_1.translation.NETWORK_QUALITY_DIAGNOSIS_PROCESS_SUBJECT, result: "",
            success: true
        };
        let networkQuality = (osService_1.osService.osType === types_3.eOSType.mac)
            ? await this.getNetworkQualityMac()
            : await this.getNetworkQualityWindows();
        switch (networkQuality) {
            case eNetworkQuality.low:
                diagnosis = { ...diagnosis, result: translation_1.translation.NETWORK_QUALITY_DIAGNOSIS_PROCESS_LOW };
                break;
            case eNetworkQuality.medium:
                diagnosis = { ...diagnosis, result: translation_1.translation.NETWORK_QUALITY_DIAGNOSIS_PROCESS_MEDIUM };
                break;
            case eNetworkQuality.high:
                diagnosis = { ...diagnosis, result: translation_1.translation.NETWORK_QUALITY_DIAGNOSIS_PROCESS_HIGH };
                break;
            case eNetworkQuality.noNetwork:
                diagnosis = { ...diagnosis, result: translation_1.translation.DIAGNOSIS_TEST_FAILED, success: false };
                break;
        }
        return diagnosis;
    }
    async getNetworkQualityMac() {
        try {
            const stdout = await shellProcess_1.shellProcess.start('networkquality -v');
            const match = stdout?.match(/Responsiveness: (\S+)/);
            return (match && match[1]) ?? eNetworkQuality.noNetwork;
        }
        catch (e) {
            return eNetworkQuality.noNetwork;
        }
    }
    async getNetworkQualityWindows() {
        try {
            const stdout = await shellProcess_1.shellProcess.start('ping -n 10 waves.com');
            const match = stdout?.match(/Average = ([0-9]+)ms/);
            if (match) {
                const ms = parseInt(match[1]);
                if (ms < PING_MS_HIGH_QUALITY) {
                    return eNetworkQuality.high;
                }
                else if (ms < PING_MS_MEDIUM_QUALITY) {
                    return eNetworkQuality.medium;
                }
                else {
                    return eNetworkQuality.low;
                }
            }
            else {
                return eNetworkQuality.noNetwork;
            }
        }
        catch (e) {
            return eNetworkQuality.noNetwork;
        }
    }
    async firewallStatus() {
        let diagnosis = {
            title: translation_1.translation.FIREWALL_STATUS_DIAGNOSIS_PROCESS_SUBJECT, result: "",
            success: true
        };
        if (osService_1.osService.osType === types_3.eOSType.mac) {
            const cmd = "/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate";
            const stdout = await shellProcess_1.shellProcess.start(cmd);
            const firewallStatus = /\(State = ([01])\)/.exec(stdout)?.[1];
            if (firewallStatus === "1") {
                diagnosis = { ...diagnosis, result: translation_1.translation.FIREWALL_STATUS_DIAGNOSIS_PROCESS_ACTIVE };
            }
            else {
                diagnosis = { ...diagnosis, result: translation_1.translation.FIREWALL_STATUS_DIAGNOSIS_PROCESS_INACTIVE };
            }
        }
        else if (osService_1.osService.osType === types_3.eOSType.windows) {
            const cmd = "netsh advfirewall show allprofiles state";
            const stdout = await shellProcess_1.shellProcess.start(cmd);
            const settings = stdout.split(/\r?\n\r?\n/);
            const regex = /(Domain|Private|Public).*?(ON|OFF)+/s;
            let result = [];
            for (let setting of settings) {
                const matches = regex.exec(setting);
                if (matches) {
                    const profile = matches[1];
                    const mode = (matches[2] === "ON")
                        ? translation_1.translation.FIREWALL_STATUS_DIAGNOSIS_PROCESS_ACTIVE
                        : translation_1.translation.FIREWALL_STATUS_DIAGNOSIS_PROCESS_INACTIVE;
                    matches && result.push(`${profile}: ${mode}`);
                }
            }
            diagnosis = { ...diagnosis, result: result.join("; ") };
        }
        return diagnosis;
    }
    async bbrv2NetworkEnabled() {
        let diagnosis = {
            title: translation_1.translation.BBRV2_NETWORK_DIAGNOSIS_PROCESS_SUBJECT,
            result: '',
            success: true
        };
        try {
            if (osService_1.osService.osType !== types_3.eOSType.windows) {
                return {
                    ...diagnosis,
                    result: translation_1.translation.DIAGNOSIS_TEST_PASSED
                };
            }
            const stdout = await shellProcess_1.shellProcess.start('powershell.exe -command "Get-NetTCPSetting | Select SettingName, CongestionProvider"');
            if (stdout.includes('BBR2')) {
                diagnosis = {
                    ...diagnosis,
                    result: translation_1.translation.DIAGNOSIS_TEST_FAILED,
                    success: false
                };
            }
            else {
                diagnosis = {
                    ...diagnosis,
                    result: translation_1.translation.DIAGNOSIS_TEST_PASSED
                };
            }
        }
        catch (e) {
            logger_1.logger.warn("NodeLicensingAndNetworkDiagnosisReport::bbrv2NetworkEnabled exception: ", e);
            diagnosis = {
                ...diagnosis,
                result: translation_1.translation.DIAGNOSIS_TEST_FAILED,
                success: false
            };
        }
        return diagnosis;
    }
}
exports.NodeLicensingAndNetworkDiagnosisReport = NodeLicensingAndNetworkDiagnosisReport;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.LAST_MAC_ADDRESS_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT)
], NodeLicensingAndNetworkDiagnosisReport.prototype, "lastAcceptableMacAddress", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.NETWORK_ADAPTERS_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT)
], NodeLicensingAndNetworkDiagnosisReport.prototype, "networkAdapters", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.PROXY_STATUS_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT)
], NodeLicensingAndNetworkDiagnosisReport.prototype, "proxyStatus", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.CURL_VERSION_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT)
], NodeLicensingAndNetworkDiagnosisReport.prototype, "curlVersion", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.LICENSE_FILES_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT)
], NodeLicensingAndNetworkDiagnosisReport.prototype, "licenseFileLocations", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.MAC_ADDRESS_CHANGE_DIAGNOSIS_PROCESS_DIAGNOSED_SUBJECT)
], NodeLicensingAndNetworkDiagnosisReport.prototype, "changedMacAdrDiagnosis", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.RANDOM_HARDWARE_ADDRESS_ON_DIAGNOSED_SUBJECT)
], NodeLicensingAndNetworkDiagnosisReport.prototype, "isRandomHardwareAddressOn", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(TIMEOUT_FOR_NETWORK_QUALITY_TEST, () => translation_1.translation.NETWORK_QUALITY_DIAGNOSIS_PROCESS_SUBJECT)
], NodeLicensingAndNetworkDiagnosisReport.prototype, "networkQuality", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.FIREWALL_STATUS_DIAGNOSIS_PROCESS_SUBJECT)
], NodeLicensingAndNetworkDiagnosisReport.prototype, "firewallStatus", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.BBRV2_NETWORK_DIAGNOSIS_PROCESS_SUBJECT)
], NodeLicensingAndNetworkDiagnosisReport.prototype, "bbrv2NetworkEnabled", null);
