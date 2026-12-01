"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShowstoppersValidatorWithDialog = void 0;
const types_1 = require("../types");
const types_2 = require("../../dialog/types");
const showstoppersValidator_1 = require("./showstoppersValidator");
const dialogService_1 = require("../../dialog/dialogService");
const translation_1 = require("../../translation/translation");
const showStoppers_1 = require("../../../areas/dialogs/showStoppers");
class ShowstoppersValidatorWithDialog {
    constructor() {
        this.innerValidator = new showstoppersValidator_1.ShowstoppersValidator();
    }
    async validate() {
        let result = {
            status: types_1.eValidationStatus.failed,
            issues: []
        };
        try {
            let initialResult = await this.innerValidator.validate();
            if (initialResult.status === types_1.eValidationStatus.success) {
                result = initialResult;
            }
            else if (initialResult.status === types_1.eValidationStatus.actionRequired) {
                let initialProcessList = initialResult.issues.length > 0 ? initialResult.issues.slice(1) : [];
                let dialogResult = await dialogService_1.dialogService.showDialog({
                    title: "", customContentClass: showStoppers_1.ShowStoppers, args: [this.innerValidator, initialProcessList],
                    closeable: false,
                    className: "showStoppers"
                });
                if (dialogResult.resultType !== types_2.eDialogResult.ok) {
                    result.issues.push(translation_1.translation.VALIDATION__USER_ABORTED);
                    result.status = types_1.eValidationStatus.aborted;
                }
                else {
                    result.status = types_1.eValidationStatus.success;
                }
            }
            else {
                return initialResult;
            }
        }
        catch {
            result.issues.push(translation_1.translation.VALIDATION__FAILED_TO_TERMINATE_RUNNING_PROCESSES);
        }
        return result;
    }
}
exports.ShowstoppersValidatorWithDialog = ShowstoppersValidatorWithDialog;
