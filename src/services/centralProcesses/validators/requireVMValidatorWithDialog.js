"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequireVMValidatorWithDialog = void 0;
const types_1 = require("../types");
const dialogService_1 = require("../../dialog/dialogService");
const requireVMValidator_1 = require("./requireVMValidator");
const cloudVMRequired_1 = __importDefault(require("../../../areas/dialogs/cloudVMRequired"));
class RequireVMValidatorWithDialog {
    constructor(products) {
        this.internalValidator = new requireVMValidator_1.RequireVMValidator(products);
    }
    async validate() {
        let result = await this.internalValidator.validate();
        if (result.status !== types_1.eValidationStatus.success) {
            await dialogService_1.dialogService.showDialog({
                title: "", customContentClass: cloudVMRequired_1.default,
                args: [result.issues[0]],
                closeable: true,
                className: "cloudVMRequired"
            });
        }
        return result;
    }
}
exports.RequireVMValidatorWithDialog = RequireVMValidatorWithDialog;
