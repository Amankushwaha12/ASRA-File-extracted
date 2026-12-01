"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MoveLicenses = void 0;
const translation_1 = require("../translation/translation");
const licenseService_1 = require("../licenses/licenseService");
const baseLicenseProcess_1 = require("./baseLicenseProcess");
const types_1 = require("../types");
const logger_1 = require("../log/logger");
const decorators_1 = require("../decorators/decorators");
const utils_1 = require("../utils");
const common_1 = require("../../session/common");
const showstoppersValidatorWithDialog_1 = require("./validators/showstoppersValidatorWithDialog");
var eLicenseProcessType;
(function (eLicenseProcessType) {
    eLicenseProcessType[eLicenseProcessType["activate"] = 0] = "activate";
    eLicenseProcessType[eLicenseProcessType["deactivate"] = 1] = "deactivate";
    eLicenseProcessType[eLicenseProcessType["move"] = 2] = "move";
})(eLicenseProcessType || (eLicenseProcessType = {}));
class MoveLicenses extends baseLicenseProcess_1.BaseLicenseProcess {
    constructor(sessionData, source, targetDevice, licenses, clearDawCache = false) {
        super(sessionData, source, targetDevice, licenses, clearDawCache ? [new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog()] : [], clearDawCache);
        this.messages = new Map([
            [eLicenseProcessType.activate, {
                    successMessage: translation_1.translation.DEVICES__ACTIVATE_LICENSES_SUCCEEDED_MESSAGE,
                    failedMessage: translation_1.translation.DEVICES__ACTIVATE_LICENSES_FAILED_MESSAGE,
                    processMessage: translation_1.translation.DEVICES__ACTIVATING_LICENSES_MESSAGE,
                    cancelMessage: translation_1.translation.DEVICES__ACTIVATING_LICENSES_CANCEL_MESSAGE
                }],
            [eLicenseProcessType.deactivate, {
                    successMessage: translation_1.translation.DEVICES__DEACTIVATE_LICENSES_SUCCEEDED_MESSAGE,
                    failedMessage: translation_1.translation.DEVICES__DEACTIVATE_LICENSES_FAILED_MESSAGE,
                    processMessage: translation_1.translation.DEVICES__DEACTIVATING_LICENSES_MESSAGE,
                    cancelMessage: translation_1.translation.DEVICES__DEACTIVATING_LICENSES_CANCEL_MESSAGE
                }],
            [eLicenseProcessType.move, {
                    successMessage: translation_1.translation.DEVICES__MOVE_LICENSES_SUCCEEDED_MESSAGE,
                    failedMessage: translation_1.translation.DEVICES__MOVE_LICENSES_FAILED_MESSAGE,
                    processMessage: translation_1.translation.DEVICES__MOVING_LICENSES_MESSAGE,
                    cancelMessage: translation_1.translation.DEVICES__MOVING_LICENSES_CANCEL_MESSAGE
                }],
        ]);
        if (licenses.every(l => l.licenseInfo.deviceID === common_1.CLOUD_DEVICE.id)) {
            this.processType = eLicenseProcessType.activate;
        }
        else if (targetDevice.id === common_1.CLOUD_DEVICE.id) {
            this.processType = eLicenseProcessType.deactivate;
        }
        else {
            this.processType = eLicenseProcessType.move;
        }
    }
    async doPerform() {
        let result;
        let started = new Date();
        try {
            result = await licenseService_1.licenseService.moveLicenses(this.sessionData, this.licenses.map(l => l.licenseInfo), this.targetDevice);
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::doPerform error`, parsedError);
            result = {
                success: false,
                title: this.failedMessage,
                description: parsedError.message,
                error: parsedError,
                duration: (0, utils_1.getElapsedTime)(started)
            };
        }
        return result;
    }
    get successMessage() {
        return this.messages.get(this.processType).successMessage;
    }
    get failedMessage() {
        return this.messages.get(this.processType).failedMessage;
    }
    get processMessage() {
        return this.messages.get(this.processType).processMessage;
    }
    get cancelMessage() {
        return this.messages.get(this.processType).cancelMessage;
    }
}
exports.MoveLicenses = MoveLicenses;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("MoveLicenses::doPerform")
], MoveLicenses.prototype, "doPerform", null);
