"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.StartupPermissionFixer = void 0;
const types_1 = require("./types");
const types_2 = require("../async/types");
const baseCentralSimpleProcess_1 = require("./baseCentralSimpleProcess");
const common_1 = require("../initialization/behaviours/common");
const types_3 = require("../initialization/behaviours/types");
const logger_1 = require("../log/logger");
const utils_1 = require("../utils");
const osService_1 = require("../os/osService");
const userSettings_1 = require("../configuration/user/userSettings");
const centralSettings_1 = require("../configuration/central/centralSettings");
const types_4 = require("../types");
const permissionFixer_1 = require("./permissionFixer");
const translation_1 = require("../translation/translation");
const appInformationService_1 = require("../appInformation/appInformationService");
const common_2 = require("../progress/common");
const showstoppersValidator_1 = require("./validators/showstoppersValidator");
const icon_1 = require("../icon/icon");
const common_3 = require("./common");
const diagnosisReportProcess_1 = require("./diagnosisReportProcess");
const types_5 = require("../os/types");
const adminProcess_1 = require("../externalProcess/behaviours/adminProcess");
const REFRESH_SHOWSTOPPERS_TIMEOUT_MS = 3000;
class StartupPermissionFixer extends baseCentralSimpleProcess_1.BaseCentralSimpleProcess {
    constructor(sessionData, source) {
        super(sessionData, source, []);
        this.internalProcess = new permissionFixer_1.PermissionFixer(sessionData, source, []);
    }
    async doPerform(secondAttempt) {
        let result = { success: true, title: this.successMessage, description: "", duration: 0 };
        let shouldRetry = false;
        if ((0, common_1.isSwitchOn)(types_3.eCommandLineSwitch.noStartupValidations)) {
            logger_1.logger.warn(`${this.constructor.name}::doPerform skipping permission fixer, ignore flag was detected`);
            return result;
        }
        let start = new Date();
        let showstoppersValidator = new showstoppersValidator_1.ShowstoppersValidator();
        let lastProgress = 0;
        let validatorsResult = await showstoppersValidator.validate();
        let validatorsProgress = {
            progress: common_2.INDECISIVE_PROGRESS,
            title: this.processMessage,
            description: "",
            status: types_2.eProgressStatus.pending
        };
        let processesNameList = "";
        try {
            this.internalProcess.onProgress.subscribe(p => this.onProgress.notify({
                ...p, addendum: translation_1.translation.PROGRESS__PERMISSION_FIXER__EXECUTION_ADDENDUM,
                progress: lastProgress = Math.max(p.progress, lastProgress)
            }));
            while (validatorsResult.issues.length > 1) {
                processesNameList = validatorsResult.issues.slice(1).join(",");
                this.onProgress.notify({
                    ...validatorsProgress,
                    addendum: (0, utils_1.stringFormat)(translation_1.translation.SPLASH__SHOWSTOPPER__MESSAGE, processesNameList),
                    progress: lastProgress,
                    canBeCancelled: types_2.eProgressCanBeCancelled.yes
                });
                await (0, utils_1.sleep)(REFRESH_SHOWSTOPPERS_TIMEOUT_MS);
                validatorsResult = await showstoppersValidator.validate();
            }
            result = permissionFixer_1.PermissionFixer.ensureFailureDescription(await this.internalProcess.perform());
        }
        catch (e) {
            let parsedError = types_4.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::doPerform failed`, parsedError.message);
            await new diagnosisReportProcess_1.DiagnosisReportProcess({
                username: '', userGuid: '', timeToken: '', loggedIn: true
            }, types_1.eCentralProcessSource.permissionFixer).perform();
            result = {
                ...result,
                success: false,
                title: this.failedMessage,
                description: permissionFixer_1.PermissionFixer.getFailureDescription(parsedError.message)
            };
        }
        finally {
            if (!result.success && !secondAttempt && osService_1.osService.osType === types_5.eOSType.mac) {
                logger_1.logger.info(`${this.constructor.name}::doPerform uninstalling the helper tool`);
                try {
                    await adminProcess_1.AdminProcess.uninstallHelper();
                }
                catch (e) {
                    let parsedError = types_4.CentralError.parse(e);
                    logger_1.logger.error(`${this.constructor.name}::doPerform helper tool uninstall failed`, parsedError.message, parsedError.stack);
                    this.internalProcess.onProgress.unsubscribeAll();
                    result = {
                        ...result,
                        success: false,
                        title: this.failedMessage,
                        description: permissionFixer_1.PermissionFixer.getFailureDescription(parsedError.message)
                    };
                }
                if (result.success) {
                    logger_1.logger.info(`${this.constructor.name}::doPerform helper tool uninstalled, invoking 2nd attempt`);
                    shouldRetry = true;
                }
            }
            this.internalProcess.onProgress.unsubscribeAll();
            if (!shouldRetry) {
                result = { ...result, duration: (0, utils_1.getElapsedTime)(start) };
                await this.logPostProcessSummary(result);
            }
        }
        if (shouldRetry) {
            return this.doPerform(true);
        }
        return result;
    }
    async shouldRun() {
        await StartupPermissionFixer.handleInstrumentsDataFolder();
        if (userSettings_1.userSettings.permissionFixer.alwaysRun ||
            userSettings_1.userSettings.permissionFixer.lastRunVersion < centralSettings_1.centralSettings.permissionFixerVersion) {
            return true;
        }
        for (let pathToValidate of await (0, common_3.getPathsToValidate)()) {
            let path = pathToValidate.path;
            logger_1.logger.verbose("StartupPermissionFixerProcess::shouldRun check if path exist", path);
            if (!await osService_1.osService.exists(path)) {
                if (pathToValidate.recreateIfNotExist) {
                    logger_1.logger.info("StartupPermissionFixerProcess::shouldRun path does not exists", path, "and need to be recreated");
                    return true;
                }
            }
            else if (!await osService_1.osService.isPathWritable(path)) {
                logger_1.logger.warn("StartupPermissionFixerProcess::shouldRun path exists but is not writable", path);
                return true;
            }
        }
        return false;
    }
    static async getInstrumentsDataFolder() {
        if (!await osService_1.osService.exists(userSettings_1.userSettings.installation.instrumentsDataFolder)) {
            logger_1.logger.warn("StartupPermissionFixerProcess::getInstrumentsDataFolders user settings' instruments data folder doesn't exist", userSettings_1.userSettings.installation.instrumentsDataFolder);
            let installation = {
                ...userSettings_1.userSettings.installation, instrumentsDataFolder: userSettings_1.userSettings.defaults.installation.instrumentsDataFolder
            };
            await userSettings_1.userSettings.update({ installation });
        }
        return userSettings_1.userSettings.installation.instrumentsDataFolder;
    }
    static async handleInstrumentsDataFolder() {
        try {
            let sampleLibrariesPath = await StartupPermissionFixer.getInstrumentsDataFolder();
            if (!await osService_1.osService.exists(sampleLibrariesPath) && sampleLibrariesPath === userSettings_1.userSettings.defaults.installation.instrumentsDataFolder) {
                let instrumentsDataFolder = osService_1.osService.extractDirectory(sampleLibrariesPath);
                let wavesDataFolder = osService_1.osService.extractDirectory(instrumentsDataFolder);
                let shouldHandleIconOnWaveDataFolder = !await osService_1.osService.exists(wavesDataFolder);
                logger_1.logger.info("StartupPermissionFixerProcess::handleInstrumentsDataFolder attempt to recreate", sampleLibrariesPath);
                await osService_1.osService.makePath(sampleLibrariesPath);
                logger_1.logger.info("StartupPermissionFixerProcess::handleInstrumentsDataFolder user settings' instruments data folder created");
                osService_1.osService.makeWritable(sampleLibrariesPath);
                logger_1.logger.info("StartupPermissionFixerProcess::handleInstrumentsDataFolder user settings' instruments data folder made writable");
                if (shouldHandleIconOnWaveDataFolder) {
                    await icon_1.icon.setWavesIconToFolder(wavesDataFolder);
                }
            }
        }
        catch (e) {
            let parsedError = types_4.CentralError.parse(e);
            logger_1.logger.warn("StartupPermissionFixerProcess::handleInstrumentsDataFolder may not have created the instruments data folder", parsedError.message, parsedError.stack);
        }
    }
    get failedMessage() {
        return this.internalProcess.failedMessage;
    }
    get processMessage() {
        return this.internalProcess.processMessage;
    }
    get successMessage() {
        return this.internalProcess.successMessage;
    }
    get cancelMessage() {
        return this.internalProcess.cancelMessage;
    }
    async logPostProcessSummary(result) {
        let issues = [];
        for (let pathToValidate of await (0, common_3.getPathsToValidate)()) {
            let path = pathToValidate.path;
            if (!await osService_1.osService.exists(path)) {
                if (pathToValidate.recreateIfNotExist) {
                    issues.push(`"${path}" - doesn't exist or no access`);
                }
            }
            else if (!await osService_1.osService.isPathWritable(path)) {
                issues.push(`"${path}" - no access`);
            }
        }
        if (issues.length > 0) {
            logger_1.logger.critical([`${this.constructor.name}::logPostProcessSummary completed`,
                result.success ? `Process reported no errors but ${appInformationService_1.appInformationService.name} detected the following issues:` : "Process failed, remaining issues:",
                ...issues.map(issue => `\t${issue}`)
            ].join(`${osService_1.osService.newLineSeparator}\t`));
        }
        else {
            logger_1.logger.info(`${this.constructor.name}::logPostProcessSummary completed, no residual issues detected`);
        }
    }
}
exports.StartupPermissionFixer = StartupPermissionFixer;
