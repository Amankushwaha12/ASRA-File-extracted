"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseLicenseProcess = void 0;
const types_1 = require("../async/types");
const eventHandler_1 = require("../async/eventHandler");
const common_1 = require("./common");
const common_2 = require("../../session/common");
const wleService_1 = require("../wle/wleService");
const osService_1 = require("../os/osService");
const logger_1 = require("../log/logger");
const translation_1 = require("../translation/translation");
const decorators_1 = require("../decorators/decorators");
const types_2 = require("../types");
const utils_1 = require("../utils");
const devicesService_1 = require("../devices/devicesService");
const InstlWrapper_1 = require("../instl/InstlWrapper");
const common_3 = require("../version/common");
class BaseLicenseProcess {
    constructor(sessionData, source, targetDevice, licenses, validators, clearDawCache = false) {
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.support = (0, common_1.createGenericUserInteractiveSupport)();
        this.sessionData = sessionData;
        this.source = source;
        this.targetDevice = targetDevice;
        this.licenses = licenses;
        this.validators = validators;
        this.clearDawCache = clearDawCache;
        this.onDone = new eventHandler_1.RetroactiveEventHandler();
        this.onProgress = new eventHandler_1.RetroactiveEventHandler();
    }
    async perform() {
        let result = {
            success: false,
            title: this.failedMessage,
            description: "",
            duration: 0
        };
        let started = new Date();
        try {
            this.onProgress.notify({
                title: this.processMessage,
                description: "",
                progress: 0,
                status: types_1.eProgressStatus.running,
                canBeCancelled: types_1.eProgressCanBeCancelled.no
            });
            let moveLicensesResult = await this.doPerform();
            if (!moveLicensesResult.success) {
                result = {
                    ...result, title: moveLicensesResult.title || this.failedMessage,
                    description: moveLicensesResult.description,
                    error: moveLicensesResult.error
                };
            }
            else {
                this.onProgress.notify({
                    title: this.processMessage,
                    description: "",
                    progress: 50,
                    status: types_1.eProgressStatus.running,
                    canBeCancelled: types_1.eProgressCanBeCancelled.no
                });
                let verificationResult = await this.verify();
                if (!verificationResult.success) {
                    result = {
                        ...result, title: verificationResult.title || this.failedMessage,
                        description: verificationResult.description,
                        error: verificationResult.error
                    };
                }
                else {
                    this.onProgress.notify({
                        title: this.processMessage,
                        description: "",
                        progress: 98,
                        status: types_1.eProgressStatus.running
                    });
                    result = { ...result, success: true, title: this.successMessage };
                    if (this.clearDawCache) {
                        await InstlWrapper_1.instlWrapper.runClearDawCache(this);
                    }
                }
            }
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            logger_1.logger.error("BaseLicenseProcess::perform failed", parsedError);
            result = { ...result, title: this.failedMessage, description: parsedError.message, error: parsedError };
        }
        finally {
            let statistics = [
                `${this.constructor.name}::logStatistics`,
                `Target device: ${devicesService_1.devicesService.getDeviceNickname(this.targetDevice)} (${this.targetDevice.id})`,
                `${this.constructor.name}: ${(0, utils_1.timeSpanToString)((0, utils_1.getElapsedTime)(started))}`,
                "Licenses:",
                ...this.licenses.map(l => `\t${l.product.name} ${(0, common_3.versionMajorMinorFixToString)(l.licenseInfo.licensedVersion)}`)
                    .sort((a, b) => a.localeCompare(b))
            ].join(`${osService_1.osService.newLineSeparator}\t`);
            logger_1.logger.info(statistics);
        }
        result = { ...result, duration: (0, utils_1.getElapsedTime)(started) };
        this.onDone.notify(result);
        return result;
    }
    async validate() {
        return (0, common_1.getValidationResult)(this.validators);
    }
    async verify() {
        let result = {
            success: false,
            title: "",
            description: "",
            duration: 0
        };
        let started = new Date();
        let devicesIDsToSync = new Set([this.targetDevice.id, ...this.licenses.map(l => l.licenseInfo.deviceID)]);
        let devicesToSync = [...devicesService_1.devicesService.physicalDevices].filter(pd => devicesIDsToSync.has(pd.id));
        let output = await wleService_1.wleService.sync(this.sessionData.userGuid, devicesToSync);
        let { success, httpCode } = wleService_1.wleService.getWleResponse(output);
        if (success) {
            if (this.targetDevice.id !== common_2.CLOUD_DEVICE.id) {
                let expectedLicenseFile = osService_1.osService.concatPath(this.targetDevice.licenseLocation, `${this.sessionData.userGuid}_${this.targetDevice.id}.wle`);
                logger_1.logger.info("BaseLicenseProcess::verify expects license file at", expectedLicenseFile);
                let ok = await osService_1.osService.exists(expectedLicenseFile);
                if (ok) {
                    logger_1.logger.info("BaseLicenseProcess::verify license exist");
                    result = { ...result, success: true };
                }
                else {
                    logger_1.logger.error("BaseLicenseProcess::verify license was not found at", expectedLicenseFile);
                    result = {
                        ...result, title: translation_1.translation.DEVICES__FAILED_TO_WRITE_LICENSE_FILES_TITLE,
                        description: translation_1.translation.DEVICES__PLEASE_CHECK_YOUR_DEVICE__TITLE,
                        error: types_2.CentralError.parse(translation_1.translation.DEVICES__PLEASE_SEND_THE_LICENSES_TO_THE_CLOUD_AND_RETRY_ON_ANOTHER_DEVICE_TITLE)
                    };
                }
            }
            else {
                result = { ...result, success: true };
            }
        }
        else {
            const httpErrorTitle = (0, utils_1.stringFormat)(translation_1.translation.DEVICES__HTTP_ERROR_DURING_MOVE_LICENSES_OR_SYNC, httpCode.toString());
            result = {
                ...result, success: false, title: translation_1.translation.DEVICES__MOVE_LICENSES_OR_SYNC_FAILED_TITLE,
                description: httpErrorTitle, error: types_2.CentralError.parse(httpErrorTitle)
            };
        }
        return { ...result, duration: (0, utils_1.getElapsedTime)(started) };
    }
}
exports.BaseLicenseProcess = BaseLicenseProcess;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("BaseLicenseProcess::perform")
], BaseLicenseProcess.prototype, "perform", null);
