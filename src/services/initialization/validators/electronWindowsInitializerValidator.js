"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronWindowsInitializerValidator = void 0;
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
const types_1 = require("../types");
const osService_1 = require("../../os/osService");
const promiseFactory_1 = require("../../async/promiseFactory");
const logger_1 = require("../../log/logger");
const appInformationService_1 = require("../../appInformation/appInformationService");
const winNodeDisk_1 = require("../../disk/behaviours/winNodeDisk");
const types_2 = require("../../types");
const utils_1 = require("../../utils");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const electronInitializerValidator_1 = require("./electronInitializerValidator");
const FREE_SPACE_TIMEOUT_MS = 5000;
class ElectronWindowsInitializerValidator extends electronInitializerValidator_1.ElectronInitializerValidator {
    constructor(settingsFileName) {
        super();
    }
    static get errorMessageWhenPathAlreadyContainedPowerShell() {
        return `${appInformationService_1.appInformationService.name} cannot access PowerShell.
					
This may be because:

1. An antivirus is preventing ${appInformationService_1.appInformationService.name} from running PowerShell. Please disable your antivirus software and try running ${appInformationService_1.appInformationService.name} again.

2. You do not have sufficient privileges to run PowerShell. Please try another Administrator account and run ${appInformationService_1.appInformationService.name} as an Admin, or contact your machine's Admin.

3. PowerShell has been removed from your machine. Try to run Windows repair, or contact your machine's Admin.`;
    }
    static get errorMessageWhenPathDidntContainPowerShell() {
        return `${ElectronWindowsInitializerValidator.errorMessageWhenPathAlreadyContainedPowerShell}

4. Your machine configuration is set to disable PowerShell. Please try to run Windows repair, or contact your machine's Admin.`;
    }
    static get errorMessageWhenCantGetMainDriveFreeSpace() {
        return `${appInformationService_1.appInformationService.name} cannot detect the free space on your OS drive. Therefore, it cannot install software or manage licenses.
					
This may be because:

1. An antivirus is blocking ${appInformationService_1.appInformationService.name} from accessing Windows Management Interface (WMI). Please disable your antivirus software and try running ${appInformationService_1.appInformationService.name} again.

2. You do not have sufficient privileges to access WMI services. Please try another Administrator account in order to run ${appInformationService_1.appInformationService.name} as an Admin, or contact your machine's Admin.

3. Your WMI Repository is missing or corrupted. Try to run Windows repair, or contact your machine's Admin.`;
    }
    async validate(initializationResult) {
        let result;
        ElectronWindowsInitializerValidator.validateEnvironmentVariables();
        result = await this.checkPowerShell(initializationResult);
        if (result !== types_1.eInitializationValidationResult.success) {
            return result;
        }
        result = await ElectronWindowsInitializerValidator.checkRunAsAdmin(initializationResult);
        if (result !== types_1.eInitializationValidationResult.success) {
            return result;
        }
        result = await ElectronWindowsInitializerValidator.checkOSDriveFreeSpace(initializationResult);
        if (result !== types_1.eInitializationValidationResult.success) {
            return result;
        }
        return await this.checkOSUserName(initializationResult);
    }
    static validateEnvironmentVariables() {
        let envPaths = process.env?.Path?.split(";") ?? [];
        let absoluteSystemRoot = process.env?.["SystemRoot"] ?? "C:\\Windows";
        let envPathsLowercase = new Set(envPaths.map(e => e.replace(/[\\/]+$/, "").toLocaleLowerCase()));
        let pathsToAdd = [];
        let expectedPathsRelativeToSystemRoot = [
            "System32",
            "",
            osService_1.osService.concatPath("System32", "Wbem"),
            osService_1.osService.concatPath("System32", "WindowsPowerShell", "v1.0")
        ];
        for (let relativeExpectedPath of expectedPathsRelativeToSystemRoot) {
            let lowerCaseVariablePath = osService_1.osService.concatPath("%SystemRoot%", relativeExpectedPath).toLocaleLowerCase();
            let lowerCaseAbsolutePath = osService_1.osService.concatPath(absoluteSystemRoot, relativeExpectedPath).toLocaleLowerCase();
            if (envPathsLowercase.has(lowerCaseVariablePath) || envPathsLowercase.has(lowerCaseAbsolutePath)) {
                continue;
            }
            pathsToAdd.push(lowerCaseAbsolutePath);
        }
        if (pathsToAdd.length > 0) {
            envPaths.splice(0, 0, ...pathsToAdd);
            process.env.Path = envPaths.join(";");
        }
        if (process.env?.ComSpec?.endsWith(";")) {
            process.env.ComSpec = process.env.ComSpec.replace(/;+$/, "");
        }
    }
    async checkPowerShell(initializationResult) {
        let foundPowerShell = true;
        try {
            let powerShellLocation = await shellProcess_1.shellProcess.start("where powershell.exe");
            logger_1.logger.verbose("ElectronWindowsInitializerValidator::validate powershell location", powerShellLocation?.trim() ?? powerShellLocation);
        }
        catch (e) {
            logger_1.logger.warn("ElectronWindowsInitializerValidator::validate failed to find powershell location");
            foundPowerShell = false;
        }
        if (!foundPowerShell) {
            let env = process.env?.Path?.split(";") ?? [];
            let expectedPath = osService_1.osService.concatPath(process.env?.["SystemRoot"] ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0");
            if (env.some(e => e.toLocaleLowerCase().includes(expectedPath.toLocaleLowerCase()))) {
                logger_1.logger.warn("ElectronWindowsInitializerValidator::validate ps path exist");
                initializationResult.errorMessage = ElectronWindowsInitializerValidator.errorMessageWhenPathAlreadyContainedPowerShell;
                return types_1.eInitializationValidationResult.failedValidation;
            }
            env.push(expectedPath);
            process.env.Path = env.join(";");
        }
        if ((await osService_1.osService.getShellVersion()).major === 0) {
            logger_1.logger.error("ElectronWindowsInitializerValidator::validate could not get PowerShell version");
            initializationResult.errorMessage = ElectronWindowsInitializerValidator.errorMessageWhenPathDidntContainPowerShell;
            return types_1.eInitializationValidationResult.failedValidation;
        }
        return types_1.eInitializationValidationResult.success;
    }
    static async checkRunAsAdmin(_initializationResult) {
        try {
            let ifNotEmptyThenAdmin = await shellProcess_1.shellProcess.start("net session 2>nul");
            if (ifNotEmptyThenAdmin && ifNotEmptyThenAdmin.replace(/\s/g, '').length > 0) {
                logger_1.logger.warn("ElectronWindowsInitializerValidator::validate running in admin mode");
                process.env["CentralRunAsAdmin"] = "Yes";
            }
        }
        catch (e) {
        }
        return types_1.eInitializationValidationResult.success;
    }
    static async checkOSDriveFreeSpace(initializationResult) {
        let result = types_1.eInitializationValidationResult.failedValidation;
        let freeDiskSpaceBehaviour = new winNodeDisk_1.WinNodeDisk();
        let programFilesPath = process.env["PROGRAMFILES(X86)"] || process.env.PROGRAMFILES || "c:";
        let generatePromises = () => (0, promiseFactory_1.first)([freeDiskSpaceBehaviour.getFreeSpaceGB(programFilesPath)
                .then(size => size > 0 ? types_1.eInitializationValidationResult.success : types_1.eInitializationValidationResult.failedValidation),
            (0, utils_1.sleep)(FREE_SPACE_TIMEOUT_MS).then(() => types_1.eInitializationValidationResult.failedValidation)]);
        try {
            result = await generatePromises();
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            logger_1.logger.error("ElectronWindowsInitializerValidator::checkOSDriveFreeSpace failed", parsedError.message);
        }
        if (result === types_1.eInitializationValidationResult.failedValidation) {
            logger_1.logger.warn("ElectronWindowsInitializerValidator::checkOSDriveFreeSpace async method timed out or failed, retry (should use sync method)");
            result = await generatePromises();
            if (result === types_1.eInitializationValidationResult.failedValidation) {
                logger_1.logger.error("ElectronWindowsInitializerValidator::checkOSDriveFreeSpace method timed out or failed again, this is likely an OS level error");
            }
        }
        if (result === types_1.eInitializationValidationResult.failedValidation) {
            initializationResult.errorMessage = ElectronWindowsInitializerValidator.errorMessageWhenCantGetMainDriveFreeSpace;
        }
        return result;
    }
    async checkOSUserName(initializationResult) {
        let result = types_1.eInitializationValidationResult.failedValidation;
        let userName = "";
        try {
            const homeDirectory = os_1.default.homedir();
            if (homeDirectory) {
                userName = path_1.default.basename(homeDirectory);
            }
        }
        catch (e) {
            logger_1.logger.error("ElectronWindowsInitializerValidator::checkOSUserName failed", types_2.CentralError.parse(e));
        }
        return await this.validateUserName(userName);
    }
}
exports.ElectronWindowsInitializerValidator = ElectronWindowsInitializerValidator;
