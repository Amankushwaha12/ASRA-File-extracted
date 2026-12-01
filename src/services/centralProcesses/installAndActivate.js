"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstallAndActivate = void 0;
const onlineInstallation_1 = require("./onlineInstallation");
const types_1 = require("./types");
const translation_1 = require("../translation/translation");
const moveLicenses_1 = require("./moveLicenses");
const chainedProcess_1 = require("./chainedProcess");
class InstallAndActivate {
    constructor(sessionData, installSource, products, sourceDevice, targetDevice, validators, instrumentDataFolder, createShortcuts, licenses, clearDawCache = false) {
        this.installProcess = new onlineInstallation_1.OnlineInstallation(sessionData, installSource, products, sourceDevice, targetDevice, validators, instrumentDataFolder, createShortcuts);
        this.licenseProcess = new moveLicenses_1.MoveLicenses(sessionData, installSource, targetDevice, licenses, clearDawCache);
        this.chainedProcess = new chainedProcess_1.ChainedProcess(this.installProcess, this.licenseProcess, types_1.eProcessWeight.heavy, translation_1.translation.INSTALLATION__INSTALLING_PRODUCTS_TITLE, "", false);
    }
    get source() {
        return this.chainedProcess.source;
    }
    get sourceDevice() {
        return this.installProcess.sourceDevice;
    }
    get targetDevice() {
        return this.installProcess.targetDevice;
    }
    perform() {
        return this.chainedProcess.perform();
    }
    validate() {
        return this.chainedProcess.validate();
    }
    get instrumentDataFolder() {
        return this.installProcess.instrumentDataFolder;
    }
    get createShortcuts() {
        return this.installProcess.createShortcuts;
    }
    get sessionData() {
        return this.chainedProcess.sessionData;
    }
    get products() {
        return this.installProcess.products;
    }
    get licenses() {
        return this.licenseProcess.licenses;
    }
    get onProgress() {
        return this.chainedProcess.onProgress;
    }
    get onDone() {
        return this.chainedProcess.onDone;
    }
    get onCancelRequest() {
        return this.chainedProcess.onCancelRequest;
    }
    get failedMessage() {
        return this.chainedProcess.failedMessage;
    }
    get processMessage() {
        return this.chainedProcess.processMessage;
    }
    get successMessage() {
        return translation_1.translation.ACTIVATION__INSTALL_AND_ACTIVATE_SUCCEEDED_MESSAGE;
    }
    get cancelMessage() {
        return this.chainedProcess.cancelMessage;
    }
    get addendumMessage() {
        return this.chainedProcess.addendumMessage;
    }
    get support() {
        return this.chainedProcess.support;
    }
    get runVersionOrganizer() {
        return this.installProcess.runVersionOrganizer;
    }
}
exports.InstallAndActivate = InstallAndActivate;
