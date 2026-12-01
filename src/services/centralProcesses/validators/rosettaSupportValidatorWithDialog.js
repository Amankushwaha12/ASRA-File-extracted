"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RosettaSupportValidatorWithDialog = void 0;
const types_1 = require("../types");
const dialogService_1 = require("../../dialog/dialogService");
const types_2 = require("../../dialog/types");
const rosettaSupportValidator_1 = require("./rosettaSupportValidator");
class RosettaSupportValidatorWithDialog {
    constructor(products) {
        this.products = products;
        this.internalValidator = new rosettaSupportValidator_1.RosettaSupportValidator(products);
    }
    async validate() {
        let result = await this.internalValidator.validate();
        if (result.status !== types_1.eValidationStatus.success) {
            let dialogResult = await dialogService_1.dialogService.showCustomDialog(types_2.eCustomDialog.rosettaNotInstalled);
            if (dialogResult.resultType !== types_2.eDialogResult.ok) {
                result.issues.push(dialogResult.resultObject.error);
            }
            else {
                result.status = types_1.eValidationStatus.success;
            }
        }
        return result;
    }
}
exports.RosettaSupportValidatorWithDialog = RosettaSupportValidatorWithDialog;
