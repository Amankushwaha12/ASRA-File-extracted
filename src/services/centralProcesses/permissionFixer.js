"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionFixer = void 0;
const InstlWrapper_1 = require("../instl/InstlWrapper");
const translation_1 = require("../translation/translation");
const baseCentralSimpleProcess_1 = require("./baseCentralSimpleProcess");
const userSettings_1 = require("../configuration/user/userSettings");
const centralSettings_1 = require("../configuration/central/centralSettings");
class PermissionFixer extends baseCentralSimpleProcess_1.BaseCentralSimpleProcess {
    static getFailureDescription(description) {
        return description?.trim() || translation_1.translation.PERMISSION_FIXER__PROCESS_FAILED_PLEASE_INSTALLATIONS_MAY_NOT_WORK__MESSAGE;
    }
    static ensureFailureDescription(result) {
        if (result.success) {
            return result;
        }
        return { ...result, description: PermissionFixer.getFailureDescription(result.description) };
    }
    constructor(sessionData, source, validators) {
        super(sessionData, source, validators);
        this.failedMessage = translation_1.translation.PROGRESS__PERMISSION_FIXER__FAILED_TITLE;
        this.processMessage = translation_1.translation.PROGRESS__PERMISSION_FIXER__EXECUTION_TITLE;
        this.successMessage = translation_1.translation.PROGRESS__PERMISSION_FIXER__DONE_TITLE;
        this.cancelMessage = translation_1.translation.PROGRESS__PERMISSION_FIXER__CANCEL_TITLE;
    }
    async doPerform() {
        let result = await InstlWrapper_1.instlWrapper.runPermissionFixer(this);
        if (result.success) {
            let permissionFixer = { ...userSettings_1.userSettings.permissionFixer, lastRunVersion: centralSettings_1.centralSettings.permissionFixerVersion };
            await userSettings_1.userSettings.update({ permissionFixer });
        }
        return PermissionFixer.ensureFailureDescription(result);
    }
}
exports.PermissionFixer = PermissionFixer;
