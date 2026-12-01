"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionRefreshProcess = void 0;
const types_1 = require("../services/centralProcesses/types");
const eventHandler_1 = require("../services/async/eventHandler");
const types_2 = require("../services/async/types");
const promiseFactory_1 = require("../services/async/promiseFactory");
const logger_1 = require("../services/log/logger");
const session_1 = require("./session");
const devicesService_1 = require("../services/devices/devicesService");
const types_3 = require("../services/types");
const translation_1 = require("../services/translation/translation");
const common_1 = require("../services/progress/common");
const decorators_1 = require("../services/decorators/decorators");
const common_2 = require("../services/centralProcesses/common");
const utils_1 = require("../services/utils");
const wleService_1 = require("../services/wle/wleService");
const offlineInstallerService_1 = require("../services/offlineInstaller/offlineInstallerService");
const userSettings_1 = require("../services/configuration/user/userSettings");
const moveLicenses_1 = require("../services/centralProcesses/moveLicenses");
class SessionRefreshProcess {
    constructor(sessionData, source, requestType, reason, getProductsBehaviour, loginChange) {
        this.successMessage = translation_1.translation.PROGRESS__SYNCING_DONE_TITLE;
        this.failedMessage = translation_1.translation.PROGRESS__SYNCING_FAILED_TITLE;
        this.processMessage = translation_1.translation.PROGRESS__SYNCING_TITLE;
        this.cancelMessage = translation_1.translation.PROGRESS__SYNCING_CANCEL_TITLE;
        this.support = (0, common_2.createGenericUserInteractiveSupport)();
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
        this.source = source;
        this.sessionData = sessionData;
        this.reason = reason;
        this.getProductsBehaviour = getProductsBehaviour;
        this.requestType = requestType;
        this.loginChange = !!loginChange;
        this.progressListenerID = this.getProductsBehaviour.onProgress.subscribe(p => this.onProgress.notify({
            ...p, title: this.processMessage
        }));
    }
    async perform() {
        let result = {
            success: false,
            title: this.failedMessage,
            description: "",
            duration: 0,
        };
        let started = new Date();
        try {
            logger_1.logger.info(`${this.constructor.name}::perform was called for`, this.reason);
            let products = [];
            let licenseFiles = [];
            let devices = [];
            this.onProgress.notify({
                status: types_2.eProgressStatus.running,
                title: this.processMessage,
                description: "",
                progress: common_1.INDECISIVE_PROGRESS,
                canBeCancelled: types_2.eProgressCanBeCancelled.no
            });
            await devicesService_1.devicesService.refreshConnectedDevices().then(res => devices = res);
            await this.getProductsBehaviour.getProducts(this.sessionData, this.requestType)
                .then(res => { products = res.products; licenseFiles = res.licenseFiles; });
            if (await this.moveLicensesFromOldDeviceIDs(devices, licenseFiles)) {
                await this.getProductsBehaviour.getProducts(this.sessionData, this.requestType)
                    .then(res => { products = res.products; licenseFiles = res.licenseFiles; });
            }
            if (this.sessionData.loggedIn) {
                await session_1.session.loadUserDetails();
            }
            await wleService_1.wleService.createBlankWleFile(this.sessionData.userGuid, devices);
            offlineInstallerService_1.offlineInstallerService.scanAndNotify(false);
            if (userSettings_1.userSettings.automation.resetDeviceNamesOnSync) {
                session_1.session.revertDeviceNickNames();
            }
            session_1.session.doOnRefreshComplete(products, licenseFiles, devices, this.loginChange);
            result = { ...result, success: true, title: this.successMessage };
        }
        catch (e) {
            let parsedError = types_3.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::refresh failed`, parsedError);
            result = {
                ...result, description: parsedError.message || translation_1.translation.PROGRESS__SYNCING_FAILED_DESCRIPTION, error: parsedError
            };
        }
        finally {
            this.getProductsBehaviour.onProgress.unsubscribeByID(this.progressListenerID);
        }
        result = { ...result, duration: (0, utils_1.getElapsedTime)(started) };
        this.onDone.notify(result);
        return result;
    }
    async moveLicensesFromOldDeviceIDs(devices, licenseFiles) {
        let moved = false;
        for (let device of devices.filter(d => !!d.oldDeviceID)) {
            let oldDeviceID = device.oldDeviceID;
            if (SessionRefreshProcess.migratedOldDeviceIDs.has(oldDeviceID)) {
                continue;
            }
            let oldDeviceLicenseFiles = licenseFiles.filter(licenseFile => licenseFile.deviceID === oldDeviceID);
            let licenses = oldDeviceLicenseFiles
                .flatMap(licenseFile => licenseFile.products)
                .flatMap(product => product.licenses
                .filter(licenseInfo => licenseInfo.deviceID === oldDeviceID)
                .map(licenseInfo => ({ licenseInfo, product })));
            if (licenses.length === 0) {
                SessionRefreshProcess.migratedOldDeviceIDs.add(oldDeviceID);
                continue;
            }
            let nickname = devicesService_1.devicesService.inheritDeviceNickname(oldDeviceID, device.id, oldDeviceLicenseFiles[0]?.deviceName);
            logger_1.logger.info(`${this.constructor.name}::moveLicensesFromOldDeviceIDs moving`, licenses.length, "licenses from old device ID", oldDeviceID, "to", `${device.id} (${device.name})`, "as", nickname ?? device.name);
            let result = await new moveLicenses_1.MoveLicenses(this.sessionData, types_1.eCentralProcessSource.refresh, device, licenses).perform();
            if (result.success) {
                SessionRefreshProcess.migratedOldDeviceIDs.add(oldDeviceID);
                moved = true;
            }
            else {
                logger_1.logger.error(`${this.constructor.name}::moveLicensesFromOldDeviceIDs failed to move licenses from old device ID`, oldDeviceID, "to", device.id, result.description, result.error);
            }
        }
        return moved;
    }
    validate() {
        return (0, promiseFactory_1.resolve)({
            status: types_1.eValidationStatus.success,
            issues: []
        });
    }
}
exports.SessionRefreshProcess = SessionRefreshProcess;
SessionRefreshProcess.migratedOldDeviceIDs = new Set();
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("SessionRefreshProcess::perform")
], SessionRefreshProcess.prototype, "perform", null);
