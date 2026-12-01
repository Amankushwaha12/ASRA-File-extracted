"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RecoverLicenses = void 0;
const translation_1 = require("../translation/translation");
const licenseService_1 = require("../licenses/licenseService");
const baseLicenseProcess_1 = require("./baseLicenseProcess");
const types_1 = require("../types");
const logger_1 = require("../log/logger");
const decorators_1 = require("../decorators/decorators");
const utils_1 = require("../utils");
const showstoppersValidatorWithDialog_1 = require("./validators/showstoppersValidatorWithDialog");
class RecoverLicenses extends baseLicenseProcess_1.BaseLicenseProcess {
    constructor(sessionData, source, targetDevice, licenses, clearDawCache = false) {
        super(sessionData, source, targetDevice, licenses, clearDawCache ? [new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog()] : [], clearDawCache);
        this.successMessage = translation_1.translation.DEVICES__RECOVER_LICENSES_SUCCEEDED_MESSAGE;
        this.failedMessage = translation_1.translation.DEVICES__RECOVER_LICENSES_FAILED_MESSAGE;
        this.processMessage = translation_1.translation.DEVICES__RECOVERING_LICENSES_MESSAGE;
        this.cancelMessage = translation_1.translation.DEVICES__RECOVERING_LICENSES_CANCEL_MESSAGE;
    }
    async doPerform() {
        let started = new Date();
        try {
            return await licenseService_1.licenseService.recoverLicenses(this.sessionData, this.licenses.map(l => l.licenseInfo), this.targetDevice);
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::doPerform error`, parsedError);
            return {
                title: this.failedMessage,
                success: false, error: parsedError, description: parsedError.message,
                duration: (0, utils_1.getElapsedTime)(started)
            };
        }
    }
}
exports.RecoverLicenses = RecoverLicenses;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("RecoverLicenses::doPerform")
], RecoverLicenses.prototype, "doPerform", null);
