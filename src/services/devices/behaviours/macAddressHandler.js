"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MacAddressHandler = void 0;
const types_1 = require("../types");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const utils_1 = require("../../utils");
const logger_1 = require("../../log/logger");
const promises_1 = require("fs/promises");
const decorators_1 = require("../../decorators/decorators");
const IS_RANDOMIZED_TIMEOUT_MS = 3000;
const MAX_ATTEMPTS = 2;
class MacAddressHandler {
    async handle(devices) {
        let adjustedDevices = [];
        for (let device of devices) {
            if (device.type === types_1.eDeviceType.computer && device.status !== types_1.eDeviceStatus.readonly && await this.isRandomized(device.id)) {
                adjustedDevices.push({ ...device, status: types_1.eDeviceStatus.unsupportedForActivation });
            }
            else {
                adjustedDevices.push(device);
            }
        }
        return adjustedDevices;
    }
    async isRandomized(deviceId, attempt = 1) {
        if (MacAddressHandler.currentMacAddressRandomState !== undefined) {
            return MacAddressHandler.currentMacAddressRandomState;
        }
        try {
            let { guid, networkName } = await this.getWifiGuidAndNetworkName(deviceId);
            let interfaceGuid = guid;
            if (interfaceGuid) {
                MacAddressHandler.currentMacAddressRandomState = await this.isRegistryKeyExitsAndOn(interfaceGuid, 'RandomMacSeed') && await this.isRegistryKeyExitsAndOn(interfaceGuid, 'RandomMacState');
                if (networkName) {
                    MacAddressHandler.currentMacAddressRandomState ||= await this.getSpecificNetworkRandomState(interfaceGuid, networkName);
                }
            }
            else {
                MacAddressHandler.currentMacAddressRandomState = false;
            }
        }
        catch (e) {
            if (attempt < MAX_ATTEMPTS) {
                logger_1.logger.warn(`MacAddressHandler::isRandomized failed to get MAC address randomized state for device ${deviceId}, trying again attempt #${attempt}`);
                return this.isRandomized(deviceId, ++attempt);
            }
            else {
                logger_1.logger.warn(`MacAddressHandler::isRandomized failed to get MAC address randomized state for device ${deviceId}, random assumed`);
                MacAddressHandler.currentMacAddressRandomState = true;
            }
        }
        return MacAddressHandler.currentMacAddressRandomState;
    }
    async isRegistryKeyExitsAndOn(interfaceGuid, regKey) {
        let mainPath = "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\WlanSvc\\Interfaces";
        let cmd = `reg query ${mainPath}\\{${interfaceGuid}} /s /f ${regKey} || echo 0`;
        try {
            let res = await shellProcess_1.shellProcess.start(`${cmd}`);
            return this.hasMatches(res, regKey);
        }
        catch (e) {
            logger_1.logger.warn("MacAddressHandler::isRegistryKeyExitsAndOn exception when trying to fetch reg key: ", cmd, e);
            return false;
        }
    }
    hasMatches(str, regKey) {
        let pattern = new RegExp(`${regKey}\\s+REG_BINARY\\s+([a-zA-Z0-9]+)`, 'i');
        let lines = (0, utils_1.stringToLinesWithoutBlank)(str);
        let matches = lines.map(l => pattern.exec(l)?.[1]).filter(x => !!x);
        if (matches.length === 0) {
            return false;
        }
        else {
            return parseInt(matches[0], 16) > 0;
        }
    }
    async getWifiGuidAndNetworkName(deviceId) {
        let info = await shellProcess_1.shellProcess.start("netsh wlan show interfaces&exit 0");
        let guidRegex = /\s+GUID\s+:\s+([a-z0-9-]+)/;
        let guid = "";
        let addressRegex = /\s+Physical address\s+:\s+([a-z0-9:]+)/;
        let address = "";
        let ssidRegex = /\s+SSID\s+:\s+(.+)/;
        let networkName = "";
        for (let line of info.split("\n")) {
            if (guidRegex.test(line)) {
                guid = guidRegex.exec(line)?.[1] ?? "";
            }
            else if (addressRegex.test(line)) {
                address = addressRegex.exec(line)?.[1] ?? "";
            }
            else if (ssidRegex.test(line)) {
                networkName = ssidRegex.exec(line)?.[1] ?? "";
                if (guid && address.replace(/:/g, "") === deviceId.toLowerCase()) {
                    return { guid, networkName };
                }
            }
        }
        return { guid: "", networkName: "" };
    }
    async getSpecificNetworkRandomState(adapterGuid, networkName) {
        const adapterDir = `${process.env.PROGRAMDATA}\\Microsoft\\Wlansvc\\Profiles\\Interfaces\\{${adapterGuid}}`;
        const files = await (0, promises_1.readdir)(adapterDir);
        for (let file of files) {
            const path = `${adapterDir}\\${file}`;
            const xml = await (0, promises_1.readFile)(path, { encoding: 'utf8' });
            if (xml.includes(`<name>${networkName}</name>`)) {
                return xml.includes("<enableRandomization>true</enableRandomization>");
            }
        }
        return false;
    }
}
exports.MacAddressHandler = MacAddressHandler;
__decorate([
    (0, decorators_1.withTimeoutAsync)(IS_RANDOMIZED_TIMEOUT_MS)
], MacAddressHandler.prototype, "isRegistryKeyExitsAndOn", null);
__decorate([
    (0, decorators_1.withTimeoutAsync)(IS_RANDOMIZED_TIMEOUT_MS)
], MacAddressHandler.prototype, "getWifiGuidAndNetworkName", null);
__decorate([
    (0, decorators_1.withTimeoutAsync)(IS_RANDOMIZED_TIMEOUT_MS)
], MacAddressHandler.prototype, "getSpecificNetworkRandomState", null);
