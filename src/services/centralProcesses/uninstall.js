"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Uninstall = void 0;
const InstlWrapper_1 = require("../instl/InstlWrapper");
const baseCentralProductProcess_1 = require("./baseCentralProductProcess");
const translation_1 = require("../translation/translation");
const userSettings_1 = require("../configuration/user/userSettings");
const common_1 = require("./common");
class Uninstall extends baseCentralProductProcess_1.BaseCentralProductProcess {
    constructor(sessionData, installSource, products, sourceDevice, targetDevice, validators, instrumentDataFolder, clearDawCache = false) {
        super(sessionData, installSource, products, sourceDevice, targetDevice, validators, instrumentDataFolder, false, userSettings_1.userSettings.advancedMode.runVersionManagerAutomatically, clearDawCache);
        this.failedMessage = translation_1.translation.PROGRESS__UNINSTALL_FAILED_TITLE;
        this.processMessage = translation_1.translation.PROGRESS__PREPARING_TITLE;
        this.successMessage = translation_1.translation.PROGRESS__UNINSTALL_DONE_TITLE;
        this.cancelMessage = translation_1.translation.PROGRESS__UNINSTALL_CANCEL_TITLE;
        this.support = (0, common_1.createUninstallUserInteractiveSupport)();
        this.requiresNetwork = false;
    }
    async doPerform() {
        return await InstlWrapper_1.instlWrapper.uninstall(this);
    }
}
exports.Uninstall = Uninstall;
