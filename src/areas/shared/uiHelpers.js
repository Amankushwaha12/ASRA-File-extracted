"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateOSWithDialog = exports.DIALOG_TIMEOUT_MS = void 0;
const utils_1 = require("../../services/utils");
const unsupportedOSValidator_1 = require("../../services/centralProcesses/validators/unsupportedOSValidator");
const types_1 = require("../../services/centralProcesses/types");
const unsupportedOSValidatorWithDialog_1 = require("../../services/centralProcesses/validators/unsupportedOSValidatorWithDialog");
exports.DIALOG_TIMEOUT_MS = 50;
async function validateOSWithDialog(products) {
    let validationResult = await (new unsupportedOSValidator_1.UnsupportedOSValidator(products)).validate();
    if (validationResult.status !== types_1.eValidationStatus.success) {
        validationResult = await (new unsupportedOSValidatorWithDialog_1.UnsupportedOSValidatorWithDialog(products)).validate();
        await (0, utils_1.sleep)(exports.DIALOG_TIMEOUT_MS);
    }
    return validationResult.status === types_1.eValidationStatus.success;
}
exports.validateOSWithDialog = validateOSWithDialog;
