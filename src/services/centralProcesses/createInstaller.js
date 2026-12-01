"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateInstaller = void 0;
const translation_1 = require("../translation/translation");
const baseCreateOrUpdateInstallerProcess_1 = require("./baseCreateOrUpdateInstallerProcess");
const InstlWrapper_1 = require("../instl/InstlWrapper");
const types_1 = require("../types");
const logger_1 = require("../log/logger");
const osService_1 = require("../os/osService");
const openExternal_1 = require("../externalProcess/openExternal");
class CreateInstaller extends baseCreateOrUpdateInstallerProcess_1.BaseCreateOrUpdateInstallerProcess {
    constructor(sessionData, installSource, products, sourceDevice, targetDevice, validators, targetOS, title, targetFolder) {
        super(sessionData, installSource, products, sourceDevice, targetDevice, validators, targetOS, title, CreateInstaller.getInstallerNamedPath(targetFolder, title));
        this.failedMessage = translation_1.translation.PROGRESS__CREATE_INSTALLER_FAILED_TITLE;
        this.processMessage = translation_1.translation.PROGRESS__PREPARING_TITLE;
        this.successMessage = translation_1.translation.PROGRESS__CREATE_INSTALLER_DONE_TITLE;
        this.cancelMessage = translation_1.translation.PROGRESS__CREATE_INSTALLER_CANCEL_TITLE;
        this.addendumMessage = translation_1.translation.PROGRESS__THIS_MIGHT_TAKE_A_WHILE_ADDENDUM;
    }
    static getInstallerNamedPath(targetFolder, title) {
        let result = targetFolder;
        let name = title || CreateInstaller.DEFAULT_NAME;
        let endsWithName = new RegExp(`${name}[\\/]*$`, "i");
        if (!endsWithName.test(result)) {
            result = osService_1.osService.concatPath(result, name);
        }
        return result;
    }
    async doPerform() {
        let result = await InstlWrapper_1.instlWrapper.createInstaller(this);
        if (!result.success) {
            return result;
        }
        try {
            if (!await baseCreateOrUpdateInstallerProcess_1.BaseCreateOrUpdateInstallerProcess.saveOfflineInstallerInfo(this.targetDevice, this.targetFolder, this.title, this.targetOS, this.products)) {
                result = { ...result, success: false, title: this.failedMessage };
            }
            openExternal_1.openExternal.browse(this.targetFolder);
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            result = { ...result, success: false, title: this.failedMessage, error: parsedError };
            logger_1.logger.error(`${this.constructor.name}::doPerform failed`, parsedError);
        }
        return result;
    }
}
exports.CreateInstaller = CreateInstaller;
CreateInstaller.DEFAULT_NAME = "Waves";
