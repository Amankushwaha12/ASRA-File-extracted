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
exports.NodeSystemDiagnosisReport = exports.MIN_FREE_SPACE = void 0;
const os = __importStar(require("os"));
const si = __importStar(require("systeminformation"));
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const common_1 = require("./common");
const translation_1 = require("../../translation/translation");
const osService_1 = require("../../os/osService");
const types_1 = require("../../os/types");
const utils_1 = require("../../utils");
const disk_1 = require("../../disk/disk");
const session_1 = require("../../../session/session");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const path_1 = require("path");
const common_2 = require("../../centralProcesses/common");
exports.MIN_FREE_SPACE = 4;
const TIMEOUT_FOR_USB_DEVICE_REPORT = 20000;
class NodeSystemDiagnosisReport extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.title = translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_TITLE;
    }
    async report() {
        let tests = [
            this.osVersion(),
            this.osAccountUsername(),
            this.osAccountHomeDir(),
            this.osAccountType(),
            this.systemLanguage(),
            this.cpuModel(),
            this.graphics(),
            this.storageDevices(),
            this.freeSpaceTest(),
            (0, common_2.isAppleSilicon)() ? this.rosettaInstalled() : Promise.resolve({ title: '', result: '', success: false }),
            this.usbDevices(),
            this.osUptime()
        ];
        return await this.runTests(tests, this.title);
    }
    async osVersion() {
        return await this.sysInfoTest(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_VERSION_SUBJECT, async () => {
            const osInfo = await si.osInfo();
            return (0, utils_1.stringFormat)(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_VERSION_STRING, osInfo.distro, osInfo.release);
        });
    }
    async getOsAccountUsername() {
        const users = await si.users();
        return users?.[0]?.user || (osService_1.osService.osType === types_1.eOSType.windows ? (0, path_1.basename)(process.env['USERPROFILE']) : "");
    }
    async osAccountUsername() {
        return await this.sysInfoTest(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_ACCOUNT_USERNAME_SUBJECT, async () => {
            return this.getOsAccountUsername();
        });
    }
    async osAccountHomeDir() {
        return await this.sysInfoTest(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_ACCOUNT_HOME_SUBJECT, async () => {
            return os.homedir();
        });
    }
    async osAccountType() {
        return await this.sysInfoTest(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_ACCOUNT_TYPE_SUBJECT, async () => {
            let admin = false;
            if (osService_1.osService.osType === types_1.eOSType.mac) {
                let stdout = await shellProcess_1.shellProcess.start("id -Gn");
                let groups = stdout.trim().toLowerCase().split(" ");
                admin = groups.includes("admin");
            }
            else {
                let stdout = await shellProcess_1.shellProcess.start("net localgroup administrators");
                let lines = stdout.split("\n");
                let username = await this.getOsAccountUsername();
                let regex = new RegExp(`^(?:[A-Za-z]+\\\\)?${username}$`, 'i');
                for (let line of lines) {
                    if (regex.test(line.trim())) {
                        admin = true;
                        break;
                    }
                }
            }
            return admin ? translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_ACCOUNT_TYPE_ADMIN : translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_ACCOUNT_TYPE_NON_ADMIN;
        });
    }
    async systemLanguage() {
        return await this.sysInfoTest(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_SYSTEM_LANGUAGE_SUBJECT, async () => {
            return await (osService_1.osService.osType === types_1.eOSType.mac ? this.getMacSystemLanguage() : this.getWindowsSystemLanguage());
        });
    }
    async getMacSystemLanguage() {
        const output = await shellProcess_1.shellProcess.start('defaults read -g AppleLanguages');
        return output.match(/"(.+?)"/)?.[1];
    }
    async getWindowsSystemLanguage() {
        const output = await shellProcess_1.shellProcess.start('powershell -command "[System.Globalization.CultureInfo]::InstalledUICulture.Name"');
        return output.trim();
    }
    async cpuModel() {
        return await this.sysInfoTest(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_CPU_MODEL_SUBJECT, async () => {
            const cpu = await si.cpu();
            return (0, utils_1.stringFormat)(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_CPU_MODEL_STRING, cpu.manufacturer, cpu.brand, cpu.speed.toString(), os.arch());
        });
    }
    async graphics() {
        return await this.sysInfoTest(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_GPU_DISPLAYS_SUBJECT, async () => {
            const graphics = await si.graphics();
            const monitorInfo = graphics.displays.map(display => this.stringFormatAndNormalize(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_MONITOR_STRING, display.connection ?? '', display.main ? translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_MONITOR_MAIN : '', display.builtin ? translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_MONITOR_BUILT_IN : '', display.resolutionX.toString(), display.resolutionY.toString(), display.model));
            const gpuModels = graphics.controllers.map(gpu => gpu.model);
            const gpuDriverVersions = await this.getGpuDriverVersionsWindows(gpuModels);
            const gpuInfo = graphics.controllers.map((gpu, i) => this.stringFormatAndNormalize(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_GPU_STRING, gpu.model, (osService_1.osService.osType === types_1.eOSType.mac && gpu.external) ? ` ${translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_GPU_EXTERNAL}` : '', (osService_1.osService.osType === types_1.eOSType.windows) ? ` ${gpuDriverVersions[i]}` : ''));
            const scaling = (osService_1.osService.osType === types_1.eOSType.mac) ? 100 : await this.getWindowsGraphicScaling();
            const topPlaceholder = (osService_1.osService.osType === types_1.eOSType.mac) ? translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_GPU_DISPLAYS_STRING : translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_GPU_DISPLAYS_SCALING_STRING;
            return this.stringFormatAndNormalize(topPlaceholder, gpuInfo.join(",\n"), monitorInfo.join(",\n"), scaling.toString());
        });
    }
    async getGpuDriverVersionsWindows(models) {
        if (osService_1.osService.osType !== types_1.eOSType.windows) {
            return [];
        }
        const baseCmd = "reg query \"HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\Class\\{4d36e968-e325-11ce-bfc1-08002be10318}\" /s /v %s";
        const stdoutDesc = await shellProcess_1.shellProcess.start((0, utils_1.stringFormat)(baseCmd, "DriverDesc"));
        const stdoutVer = await shellProcess_1.shellProcess.start((0, utils_1.stringFormat)(baseCmd, "DriverVersion"));
        const linesDesc = (0, utils_1.stringToLines)(stdoutDesc);
        const linesVer = (0, utils_1.stringToLines)(stdoutVer);
        const regexDesc = /\s*DriverDesc\s+REG_SZ\s+(.*)$/;
        const regexVer = /\s*DriverVersion\s+REG_SZ\s+(.*)$/;
        let desc = [];
        let versions = [];
        for (let line of linesDesc) {
            const match = regexDesc.exec(line);
            match && desc.push(match[1]);
        }
        for (let line of linesVer) {
            const match = regexVer.exec(line);
            match && versions.push(match[1]);
        }
        return models.map(model => {
            const index = desc.findIndex(gpu => gpu === model);
            return versions[index];
        });
    }
    async getWindowsGraphicScaling() {
        let cmd = "powershell.exe -command \"Add-Type -AssemblyName System.Windows.Forms ; [System.Windows.Forms.Screen]::PrimaryScreen.Bounds.Height";
        let stdout = await shellProcess_1.shellProcess.start(cmd);
        let primaryHeight = parseInt(stdout.trim());
        let hardwareHeight;
        let lines;
        let numerical = /[0-9]+/;
        cmd = "powershell.exe -command \"Get-WmiObject Win32_VideoController | Select CurrentVerticalResolution\"";
        stdout = await shellProcess_1.shellProcess.start(cmd);
        lines = (0, utils_1.stringToLines)(stdout);
        hardwareHeight = parseInt(lines.find(line => numerical.test(line)) || primaryHeight.toString());
        return Math.round(hardwareHeight / primaryHeight * 100);
    }
    async storageDevices() {
        return await this.sysInfoTest(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_STORAGE_DEVICES_SUBJECT, async () => {
            const diskLayout = await si.diskLayout();
            const hd = diskLayout[0];
            return (0, utils_1.stringFormat)(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_STORAGE_DEVICE_STRING, hd.name, (0, utils_1.bytesToString)(hd.size));
        });
    }
    async freeSpaceTest() {
        let diagnosis = {
            title: translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_FREE_SPACE_SUBJECT, result: '',
            success: false
        };
        let freeSpace = await disk_1.disk.getFreeSpaceGB(session_1.session.mainDevice ? session_1.session.mainDevice.path : "");
        if (freeSpace > exports.MIN_FREE_SPACE) {
            diagnosis = { ...diagnosis, result: `Passed, has ${freeSpace} GB left`, success: true };
        }
        else {
            diagnosis = { ...diagnosis, result: `Failed, has ${freeSpace} GB left` };
        }
        return diagnosis;
    }
    async rosettaInstalled() {
        let diagnosis = {
            title: translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_ROSETTA_INSTALLED_SUBJECT, result: '',
            success: false
        };
        if ((0, common_2.rosettaExists)()) {
            diagnosis = { ...diagnosis, result: translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_ROSETTA_INSTALLED_YES, success: true };
        }
        else {
            diagnosis = { ...diagnosis, result: translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_ROSETTA_INSTALLED_NO, success: true };
        }
        return diagnosis;
    }
    async usbDevices() {
        return await this.sysInfoTest(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_USB_DEVICES_SUBJECT, async () => {
            return (osService_1.osService.osType === types_1.eOSType.mac)
                ? this.usbDevicesMac()
                : this.usbDevicesWindows();
        });
    }
    async usbDevicesMac() {
        let stdout = await shellProcess_1.shellProcess.start("system_profiler SPUSBDataType");
        let lines = (0, utils_1.stringToLines)(stdout)
            .slice(1)
            .map(line => line.trimEnd());
        let result = [];
        const INDENTATION_REGEX = /^\s*/;
        const OBJECT_NAME_REGEX = /(\s*[^:]+):$/;
        let rootLevelSpaces = 0;
        for (let line of lines) {
            if (OBJECT_NAME_REGEX.test(line)) {
                let matches = OBJECT_NAME_REGEX.exec(line);
                rootLevelSpaces ||= (INDENTATION_REGEX.exec(line) || [""])[0].length;
                result.push(matches[1].slice(rootLevelSpaces));
            }
        }
        return `\n${result.join('\n')}`;
    }
    async usbDevicesWindows() {
        const regexUSBDevice = /USB\s+(.*)\s{10}/;
        const regexSoftwareDevice = /SoftwareDevice\s+(.*)\s{10}/;
        const getDevicesByClass = async (className, regex) => {
            let stdout = await shellProcess_1.shellProcess.start(`powershell.exe -command \"Get-PnpDevice -PresentOnly | Where-Object { $_.Class -eq '${className}' }\"`);
            let lines = (0, utils_1.stringToLines)(stdout)
                .filter(line => line.length > 0)
                .slice(2);
            return lines.map(line => {
                let matches = regex.exec(line);
                return matches && matches[1] || "";
            });
        };
        let result = [...await getDevicesByClass("USB", regexUSBDevice),
            ...await getDevicesByClass("SoftwareDevice", regexSoftwareDevice)];
        return `\n${result.join('\n')}`;
    }
    async osUptime() {
        return await this.sysInfoTest(translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_UPTIME_SUBJECT, () => {
            return (0, utils_1.extendedTimeSpanToString)(os.uptime());
        });
    }
    async sysInfoTest(title, getInfo) {
        let result = {
            title,
            success: true,
            result: ""
        };
        try {
            result = {
                ...result,
                result: await getInfo(result)
            };
        }
        catch (e) {
            result = {
                ...result,
                success: false,
                result: e
            };
        }
        return result;
    }
    stringFormatAndNormalize(input, ...args) {
        return (0, utils_1.stringFormat)(input, ...args)
            .replace(/ {2,}/g, ' ')
            .replace(/ ,/g, ',');
    }
}
exports.NodeSystemDiagnosisReport = NodeSystemDiagnosisReport;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_VERSION_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "osVersion", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_ACCOUNT_USERNAME_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "osAccountUsername", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_ACCOUNT_HOME_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "osAccountHomeDir", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_ACCOUNT_TYPE_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "osAccountType", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_SYSTEM_LANGUAGE_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "systemLanguage", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_CPU_MODEL_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "cpuModel", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_GPU_DISPLAYS_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "graphics", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_STORAGE_DEVICES_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "storageDevices", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_FREE_SPACE_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "freeSpaceTest", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_ROSETTA_INSTALLED_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "rosettaInstalled", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(TIMEOUT_FOR_USB_DEVICE_REPORT, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_USB_DEVICES_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "usbDevices", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.SYSTEM_DIAGNOSIS_PROCESS_OS_UPTIME_SUBJECT)
], NodeSystemDiagnosisReport.prototype, "osUptime", null);
