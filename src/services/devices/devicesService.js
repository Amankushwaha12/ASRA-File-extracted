"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.devicesService = void 0;
const eventHandler_1 = require("../async/eventHandler");
const translation_1 = require("../translation/translation");
const common_1 = require("../../session/common");
const types_1 = require("../types");
const appInformationService_1 = require("../appInformation/appInformationService");
const connection_1 = require("../network/connection");
const osService_1 = require("../os/osService");
const logger_1 = require("../log/logger");
const decorators_1 = require("../decorators/decorators");
const centralRemoteConfiguration_1 = require("../configuration/remote/centralRemoteConfiguration");
const common_2 = require("../version/common");
const utils_1 = require("../utils");
const wleService_1 = require("../wle/wleService");
class DevicesService {
    constructor() {
        this.nicknamesCache = new Map();
        this.lastKnownPhysicalDevices = [];
        this.handlers = [];
        this.onPhysicalDevicesChanged = new eventHandler_1.EventHandler();
        this.onDeviceRenamed = new eventHandler_1.EventHandler();
    }
    init(behaviour, resolvePathBehaviour, handlers) {
        this.getPhysicalDevicesBehaviour = behaviour;
        this.getPhysicalDevicesBehaviour.onChange.subscribe(newDevicesList => this.notifyIfChanged(newDevicesList));
        this.resolvePathToDeviceBehaviour = resolvePathBehaviour;
        this.handlers = handlers;
        (0, utils_1.globalize)(this);
    }
    get physicalDevices() {
        return this.lastKnownPhysicalDevices;
    }
    isDeviceConnected(deviceID) {
        return this.lastKnownPhysicalDevices.some(pd => pd.id === deviceID);
    }
    async refreshConnectedDevices() {
        if (!wleService_1.wleService.wleAvailable) {
            logger_1.logger.warn(`${this.constructor.name}::refreshConnectedDevices WLE is not available`);
            return [];
        }
        try {
            let devices = await this.getPhysicalDevicesBehaviour.getDevices();
            this.lastKnownPhysicalDevices = await this.callDeviceHandlers(devices);
            this.addMissingDeviceNicknames(this.lastKnownPhysicalDevices);
        }
        catch (e) {
            logger_1.logger.error("DevicesServices::refreshConnectedDevices failed", types_1.CentralError.parse(e));
        }
        return this.lastKnownPhysicalDevices;
    }
    getDeviceNickname(device) {
        let id = device.id;
        return this.nicknamesCache.get(id) ?? this.sanitizeDeviceName(device.name ?? id);
    }
    async renameDevice(id, deviceType, nickname, sessionData) {
        let result = {
            success: false,
            title: translation_1.translation.DEVICES__RENAME_PROCESS__FAILED,
            description: "",
            duration: 0
        };
        let started = new Date();
        try {
            let sanitizedNickname = this.sanitizeDeviceName(nickname);
            let request = {
                TimeToken: sessionData.timeToken,
                UserGuid: sessionData.userGuid,
                ClientAppVersion: (0, common_2.versionToString)(appInformationService_1.appInformationService.version),
                DeviceID: id,
                DeviceNickName: sanitizedNickname,
                DeviceTypeID: deviceType
            };
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.renameDeviceUri, request);
            if (response.IsSuccess) {
                result = { ...result, title: translation_1.translation.DEVICES__RENAME_PROCESS__SUCCESS, success: true };
                this.setDeviceNickname(id, sanitizedNickname);
            }
            else if (response.Exception) {
                result = {
                    ...result, description: response.Exception.Message ? response.Exception.Message.join(osService_1.osService.newLineSeparator) :
                        response.Exception.Type || ""
                };
            }
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            result = { ...result, description: parsedError.message, error: parsedError };
        }
        return { ...result, duration: (0, utils_1.getElapsedTime)(started) };
    }
    setDeviceNickname(id, nickname) {
        let previousNickname = this.nicknamesCache.has(id) ? this.nicknamesCache.get(id) : null;
        nickname = id === common_1.CLOUD_DEVICE.id ? common_1.CLOUD_DEVICE.name : this.sanitizeDeviceName(nickname);
        this.nicknamesCache.set(id, nickname);
        if (previousNickname !== nickname) {
            this.onDeviceRenamed.notify({ deviceID: id, nickName: nickname });
        }
    }
    inheritDeviceNickname(oldDeviceID, newDeviceID, fallbackNickname) {
        let nickname = this.hasNickName(oldDeviceID) ? this.nicknamesCache.get(oldDeviceID) : undefined;
        if (!nickname && fallbackNickname) {
            let sanitized = this.sanitizeDeviceName(fallbackNickname);
            nickname = sanitized !== translation_1.translation.DEVICES__UNTITLED_DEVICE_TITLE ? sanitized : undefined;
        }
        if (!nickname || newDeviceID === common_1.CLOUD_DEVICE.id) {
            return undefined;
        }
        this.setDeviceNickname(newDeviceID, nickname);
        return nickname;
    }
    setDeviceNicknames(nicknames) {
        this.nicknamesCache.clear();
        this.nicknamesCache.set(common_1.CLOUD_DEVICE.id, common_1.CLOUD_DEVICE.name);
        for (let deviceID of nicknames.keys()) {
            this.nicknamesCache.set(deviceID, this.sanitizeDeviceName(nicknames.get(deviceID)));
        }
    }
    notifyIfChanged(newDevicesList) {
        let saveAndNotify = false;
        if (newDevicesList.length !== this.lastKnownPhysicalDevices.length) {
            saveAndNotify = true;
        }
        else {
            for (let newDevice of newDevicesList) {
                if (!this.lastKnownPhysicalDevices.some(d => d.id === newDevice.id && d.name === newDevice.name)) {
                    saveAndNotify = true;
                    break;
                }
            }
        }
        if (saveAndNotify) {
            this.addMissingDeviceNicknames(newDevicesList);
            this.lastKnownPhysicalDevices = newDevicesList;
            this.onPhysicalDevicesChanged.notify(newDevicesList);
        }
    }
    hasNickName(id) {
        return this.nicknamesCache.has(id) && this.nicknamesCache.get(id) !== translation_1.translation.DEVICES__UNTITLED_DEVICE_TITLE;
    }
    stripInvalidDeviceNameChars(deviceName) {
        return deviceName?.replace(/[^A-Za-z0-9 _\-]/g, "") ?? "";
    }
    sanitizeDeviceName(deviceName, fallback) {
        return this.stripInvalidDeviceNameChars(deviceName)
            .trim()
            .substring(0, common_1.MAX_DEVICE_NAME_LENGTH) || fallback || translation_1.translation.DEVICES__UNTITLED_DEVICE_TITLE;
    }
    getDeviceFromPath(path) {
        return this.resolvePathToDeviceBehaviour.getDevice(path, this.lastKnownPhysicalDevices);
    }
    addMissingDeviceNicknames(newDevicesList) {
        for (let newDevice of newDevicesList) {
            if (!this.hasNickName(newDevice.id)) {
                this.setDeviceNickname(newDevice.id, newDevice.name);
            }
        }
    }
    async callDeviceHandlers(devices) {
        for (let handler of this.handlers) {
            devices = await handler.handle(devices);
        }
        return devices;
    }
}
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("DevicesService::refreshConnectedDevices")
], DevicesService.prototype, "refreshConnectedDevices", null);
exports.devicesService = new DevicesService();
