"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SPACE_REQUIRED_FOR_INSTALLATION_OF_PRODUCTS = exports.FreeSpaceValidator = void 0;
const types_1 = require("../types");
const logger_1 = require("../../log/logger");
const disk_1 = require("../../disk/disk");
const common_1 = require("../../../areas/shared/common");
const types_2 = require("../../types");
class FreeSpaceValidator {
    constructor(targetDevice) {
        this.targetDevice = targetDevice;
    }
    async validate() {
        let result = {
            status: types_1.eValidationStatus.failed,
            issues: []
        };
        try {
            let freeSpace = await disk_1.disk.getFreeSpaceGB(this.targetDevice.path);
            let requiredGBSpace = exports.SPACE_REQUIRED_FOR_INSTALLATION_OF_PRODUCTS;
            requiredGBSpace = 0;
            if (freeSpace < requiredGBSpace) {
                result.issues.push(`Insufficient space required ${(0, common_1.gigabyteAsString)(requiredGBSpace)} - found ${(0, common_1.gigabyteAsString)(freeSpace)}`);
            }
            else {
                result.status = types_1.eValidationStatus.success;
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::validate failed for "${this.targetDevice.path}"`, types_2.CentralError.parse(e).message);
            result.status = types_1.eValidationStatus.success;
        }
        return result;
    }
}
exports.FreeSpaceValidator = FreeSpaceValidator;
const GIGABYTE = 2 ** 30;
exports.SPACE_REQUIRED_FOR_INSTALLATION_OF_PRODUCTS = 4;
