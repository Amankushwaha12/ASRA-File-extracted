"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainWindowsExternalDevice = exports.DEVICE_CHANGE_KEY = void 0;
const eventHandler_1 = require("../../async/eventHandler");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
const common_1 = require("./common");
const osService_1 = require("../../os/osService");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const common_2 = require("../../async/bridge/common");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const decorators_1 = require("../../decorators/decorators");
exports.DEVICE_CHANGE_KEY = "Devices Changed";
class ElectronMainWindowsExternalDevice {
    constructor(shellVersion) {
        this.eventBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.EXTERNAL_DEVICES_CHANGED);
        this.process = null;
        this.onDevicesChanged = new eventHandler_1.EventHandler();
        this.startProcess(shellVersion);
    }
    static async create() {
        return new ElectronMainWindowsExternalDevice(await osService_1.osService.getShellVersion());
    }
    stop() {
        logger_1.logger.info(`${this.constructor.name}::stop`);
        this.process?.cancel();
        this.process = null;
    }
    startProcess(shellVersion) {
        this.process = null;
        if (shellVersion.major > 0) {
            try {
                this.process = shellProcess_1.shellProcess.live("powershell.exe", this.processString, "-noLogo", "-noExit", `Register-WMIEvent -Query 'SELECT * FROM Win32_DeviceChangeEvent WHERE (EventType = 2 OR EventType = 3) GROUP WITHIN ${common_1.DELAYED_USB_DETECTION_SECONDS}' -Action { [System.Console]::WriteLine('${exports.DEVICE_CHANGE_KEY}') }`);
            }
            catch (e) {
                let parsedError = types_1.CentralError.parse(e);
                logger_1.logger.warn(`${this.constructor.name}::startProcess failed to run process ${parsedError.message}`);
            }
        }
        else {
            logger_1.logger.warn(`${this.constructor.name}::startProcess powershell not detected`);
        }
        if (!this.process) {
            logger_1.logger.warn(`${this.constructor.name}::startProcess USB detection is disabled`);
        }
    }
    processString(s) {
        if (s.trim() === exports.DEVICE_CHANGE_KEY) {
            this.eventBridge.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, "changed");
        }
        return s;
    }
}
exports.ElectronMainWindowsExternalDevice = ElectronMainWindowsExternalDevice;
__decorate([
    decorators_1.bind
], ElectronMainWindowsExternalDevice.prototype, "processString", null);
