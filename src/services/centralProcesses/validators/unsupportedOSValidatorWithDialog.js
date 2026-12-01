"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnsupportedOSValidatorWithDialog = void 0;
const types_1 = require("../types");
const unsupportedOSValidator_1 = require("./unsupportedOSValidator");
const dialogService_1 = require("../../dialog/dialogService");
const types_2 = require("../../dialog/types");
const translation_1 = require("../../translation/translation");
const common_1 = require("../../configuration/central/common");
const openExternal_1 = require("../../externalProcess/openExternal");
const wavesData_1 = require("../../configuration/waves/wavesData");
class UnsupportedOSValidatorWithDialog {
    constructor(products) {
        this.products = products;
        this.internalValidator = new unsupportedOSValidator_1.UnsupportedOSValidator(products);
    }
    async validate() {
        let result = await this.internalValidator.validate();
        if (result.status !== types_1.eValidationStatus.success) {
            let { keys: unsupportedRepositories, showGetCompatibleVersion } = (0, common_1.getUnsupportedRepositoryInfo)(new Set(this.products.map(p => p.repositoryKey)));
            let dialogResult = await dialogService_1.dialogService.showCustomDialog(types_2.eCustomDialog.unsupportedOS, {
                showGetCompatibleVersion,
                unsupportedRepositories
            });
            if (dialogResult.resultType !== types_2.eDialogResult.ok) {
                result.issues.push(translation_1.translation.VALIDATION__USER_ABORTED);
                result.status = types_1.eValidationStatus.aborted;
                if (showGetCompatibleVersion && dialogResult.resultObject?.aborted) {
                    openExternal_1.openExternal.open(wavesData_1.wavesData.unsupportedOSCompatibleVersion).then(() => { });
                }
            }
            else {
                result.status = types_1.eValidationStatus.success;
            }
        }
        return result;
    }
}
exports.UnsupportedOSValidatorWithDialog = UnsupportedOSValidatorWithDialog;
