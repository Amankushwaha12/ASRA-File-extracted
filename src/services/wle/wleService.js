"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wleService = void 0;
const types_1 = require("../version/types");
const types_2 = require("../types");
const logger_1 = require("../log/logger");
class WleService {
    constructor() {
        this._wleAvailable = false;
        this._wleInstallValidationFailed = false;
    }
    init(behaviour) {
        this.behaviour = behaviour;
    }
    getLicenseFiles() {
        return this.behaviour.getLicenseFiles();
    }
    getWleBinaryPath() {
        return this.behaviour.getWleBinaryPath();
    }
    async getVersion(wlePath) {
        if (wlePath) {
            return this.behaviour.getVersion(wlePath);
        }
        if (!this.cachedVersion) {
            try {
                this.cachedVersion = await this.behaviour.getVersion();
            }
            catch (e) {
                let parsedError = types_2.CentralError.parse(e);
                logger_1.logger.error("WleService::getVersion failed", parsedError);
                this.cachedVersion = new types_1.Version(0, 0, 0, 0);
            }
        }
        return this.cachedVersion;
    }
    getDevices() {
        if (!this.wleAvailable) {
            return Promise.resolve([]);
        }
        return this.behaviour.getDevices();
    }
    getDevice(id) {
        return this.behaviour.getDevice(id);
    }
    sync(userGuid, devices) {
        return this.behaviour.sync(userGuid, devices);
    }
    createBlankWleFile(userGuid, devices) {
        return this.behaviour.createBlankWleFile(userGuid, devices);
    }
    async isWleInstalled() {
        return await this.behaviour.isWleInstalled();
    }
    async shouldInstallWle() {
        let result = await this.behaviour.shouldInstallWle();
        logger_1.logger.info(`${this.constructor.name}::shouldInstallWle result: ${result}`);
        this.wleAvailable = !result;
        return result;
    }
    async installOrUpdateWle() {
        let isValidWleExisting = await this.behaviour.installOrUpdateWle();
        this.wleAvailable = isValidWleExisting;
        return isValidWleExisting;
    }
    get wleAvailable() {
        return this._wleAvailable;
    }
    set wleAvailable(value) {
        this._wleAvailable = value;
    }
    get wleInstallValidationFailed() {
        return this._wleInstallValidationFailed;
    }
    set wleInstallValidationFailed(value) {
        this._wleInstallValidationFailed = value;
    }
    getWleResponse(output) {
        return this.behaviour.getWleResponse(output);
    }
}
exports.wleService = new WleService();
