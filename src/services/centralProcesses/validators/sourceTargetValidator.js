"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SourceTargetValidator = void 0;
const types_1 = require("../types");
const types_2 = require("../../devices/types");
const osService_1 = require("../../os/osService");
const promiseFactory_1 = require("../../async/promiseFactory");
const common_1 = require("../common");
const logger_1 = require("../../log/logger");
const types_3 = require("../../types");
class SourceTargetValidator {
    constructor(sourceDevice, targetDevice) {
        this.sourceDevice = sourceDevice;
        this.targetDevice = targetDevice;
    }
    async validate() {
        let validations = [];
        if (this.sourceDevice.type !== types_2.eDeviceType.cloud) {
            validations.push(SourceTargetValidator.validatePath(this.sourceDevice.path));
        }
        if (this.targetDevice.type === types_2.eDeviceType.external) {
            validations.push(SourceTargetValidator.validatePath(this.targetDevice.path));
        }
        let results = await (0, promiseFactory_1.whenAll)(validations);
        return (0, common_1.combineValidationResults)(results);
    }
    static async validatePath(path) {
        let result = {
            status: types_1.eValidationStatus.failed,
            issues: []
        };
        try {
            let exists = await osService_1.osService.exists(path);
            if (!exists) {
                result.issues.push(`Source device is missing ${path}`);
            }
            else {
                result.status = types_1.eValidationStatus.success;
            }
        }
        catch (e) {
            logger_1.logger.error("SourceTargetValidator::validatePath failed", path, types_3.CentralError.parse(e));
            result.issues.push(`Source device is unreachable ${path}`);
        }
        return result;
    }
}
exports.SourceTargetValidator = SourceTargetValidator;
