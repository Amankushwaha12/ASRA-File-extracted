"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequireVMValidator = void 0;
const types_1 = require("../types");
const utils_1 = require("../../../areas/utils");
class RequireVMValidator {
    constructor(products) {
        this.products = products;
    }
    async validate() {
        let result = {
            status: types_1.eValidationStatus.failed,
            issues: []
        };
        let selectedRequiresVmProducts = this.products.filter(p => p.isVmRequired);
        let selectedRequiresAioProducts = [];
        let hasAllowedAioProductsOnly = false;
        let hasAllowedVenueProductsOnly = false;
        let installationNoticeText = (0, utils_1.createPreventInstallationNoticeText)(selectedRequiresVmProducts, selectedRequiresAioProducts, hasAllowedAioProductsOnly, hasAllowedVenueProductsOnly);
        if (installationNoticeText) {
            result.issues.push(installationNoticeText);
        }
        else {
            result.status = types_1.eValidationStatus.success;
        }
        return result;
    }
}
exports.RequireVMValidator = RequireVMValidator;
