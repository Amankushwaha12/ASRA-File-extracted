"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnsupportedOSValidator = void 0;
const types_1 = require("../types");
const osService_1 = require("../../os/osService");
const translation_1 = require("../../translation/translation");
const common_1 = require("../../../areas/products/common");
class UnsupportedOSValidator {
    constructor(products) {
        this.products = products;
    }
    async validate() {
        let result = {
            status: types_1.eValidationStatus.failed,
            issues: []
        };
        if (this.products.length > 0 && !(0, common_1.areProductsSystemCompatible)(osService_1.osService.osType, osService_1.osService.osVersion, this.products)) {
            result.issues.push(translation_1.translation.VALIDATION__UNSUPPORTED_OS__VALIDATION__ISSUE);
        }
        else {
            result.status = types_1.eValidationStatus.success;
        }
        return result;
    }
}
exports.UnsupportedOSValidator = UnsupportedOSValidator;
