"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RosettaSupportValidator = void 0;
const types_1 = require("../types");
const osService_1 = require("../../os/osService");
const centralSettings_1 = require("../../configuration/central/centralSettings");
const types_2 = require("../../os/types");
const common_1 = require("../common");
class RosettaSupportValidator {
    constructor(products) {
        this.products = products;
    }
    async validate() {
        let result = {
            status: types_1.eValidationStatus.failed,
            issues: []
        };
        if (osService_1.osService.osType === types_2.eOSType.mac && this.products.some(product => product.isRosettaRequired || product.repositoryKey <= centralSettings_1.centralSettings.requiresRosettaUntilVersion)) {
            let hasM1orAbove = (0, common_1.isAppleSilicon)();
            let rosettaExits = (0, common_1.rosettaExists)();
            if (hasM1orAbove && !rosettaExits) {
                result.issues.push("No rosetta installed");
            }
            else {
                result.status = types_1.eValidationStatus.success;
            }
        }
        else {
            result.status = types_1.eValidationStatus.success;
        }
        return result;
    }
}
exports.RosettaSupportValidator = RosettaSupportValidator;
