"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Repair = void 0;
const baseCentralProductProcess_1 = require("./baseCentralProductProcess");
const InstlWrapper_1 = require("../instl/InstlWrapper");
const translation_1 = require("../translation/translation");
const common_1 = require("./common");
const userSettings_1 = require("../configuration/user/userSettings");
class Repair extends baseCentralProductProcess_1.BaseCentralProductProcess {
    constructor(sessionData, installSource, products, sourceDevice, targetDevice, validators, instrumentDataFolder, createShortcuts) {
        super(sessionData, installSource, products, sourceDevice, targetDevice, validators, instrumentDataFolder, createShortcuts, userSettings_1.userSettings.advancedMode.runVersionManagerAutomatically);
        this.failedMessage = translation_1.translation.PROGRESS__REPAIRING_FAILED_TITLE;
        this.processMessage = translation_1.translation.PROGRESS__PREPARING_TITLE;
        this.successMessage = translation_1.translation.PROGRESS__REPAIRING_DONE_TITLE;
        this.cancelMessage = translation_1.translation.PROGRESS__REPAIRING_CANCEL_TITLE;
        this.addendumMessage = translation_1.translation.PROGRESS__THIS_MIGHT_TAKE_A_WHILE_ADDENDUM;
        this.support = (0, common_1.createGenericUserInteractiveSupport)();
        this.requiresNetwork = true;
    }
    async doPerform() {
        return await InstlWrapper_1.instlWrapper.repair(this);
    }
}
exports.Repair = Repair;
