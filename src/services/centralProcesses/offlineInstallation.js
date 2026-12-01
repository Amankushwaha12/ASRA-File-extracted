"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OfflineInstallation = void 0;
const InstlWrapper_1 = require("../instl/InstlWrapper");
const baseCentralProductProcess_1 = require("./baseCentralProductProcess");
const translation_1 = require("../translation/translation");
const common_1 = require("./common");
const userSettings_1 = require("../configuration/user/userSettings");
class OfflineInstallation extends baseCentralProductProcess_1.BaseCentralProductProcess {
    constructor(sessionData, installSource, products, sourceDevice, targetDevice, validators, instrumentDataFolder, createShortcuts, installEngineType) {
        super(sessionData, installSource, products, sourceDevice, targetDevice, validators, instrumentDataFolder, createShortcuts, userSettings_1.userSettings.advancedMode.runVersionManagerAutomatically);
        this.failedMessage = translation_1.translation.PROGRESS__INSTALLATION_FAILED_TITLE;
        this.processMessage = translation_1.translation.PROGRESS__PREPARING_TITLE;
        this.successMessage = translation_1.translation.PROGRESS__INSTALLING_DONE_TITLE;
        this.cancelMessage = translation_1.translation.PROGRESS__INSTALLING_CANCEL_TITLE;
        this.support = (0, common_1.createGenericUserInteractiveSupport)();
        this.requiresNetwork = false;
        this.installEngineType = installEngineType;
    }
    async doPerform() {
        return await InstlWrapper_1.instlWrapper.offlineInstall(this, this.installEngineType);
    }
}
exports.OfflineInstallation = OfflineInstallation;
