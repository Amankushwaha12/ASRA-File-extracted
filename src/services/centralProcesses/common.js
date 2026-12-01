"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rosettaExists = exports.isAppleSilicon = exports.showItemInFolder = exports.getPathsToValidate = exports.createUninstallUserInteractiveSupport = exports.createInstallUserInteractiveSupport = exports.createGenericUserInteractiveSupport = exports.getValidationResult = exports.combineValidationResults = void 0;
const types_1 = require("./types");
const translation_1 = require("../translation/translation");
const wavesData_1 = require("../configuration/waves/wavesData");
const promiseFactory_1 = require("../async/promiseFactory");
const types_2 = require("../types");
const simpleUserInteractiveProgressReporterSupport_1 = require("../async/simpleUserInteractiveProgressReporterSupport");
const osService_1 = require("../os/osService");
const types_3 = require("../os/types");
const shellProcess_1 = require("../externalProcess/shellProcess");
const electron_1 = require("electron");
function combineValidationResults(validationResults) {
    let result = {
        status: types_1.eValidationStatus.success,
        issues: []
    };
    if (validationResults.length === 0) {
        return result;
    }
    for (let v of validationResults) {
        result.issues.push(...v.issues);
        result.status = Math.max(result.status, v.status);
    }
    return result;
}
exports.combineValidationResults = combineValidationResults;
async function getValidationResult(validators) {
    let validations = validators.map(v => v.validate());
    let validationResults = await (0, promiseFactory_1.whenAll)(validations);
    let result;
    try {
        result = combineValidationResults(validationResults);
    }
    catch (e) {
        let parsedError = types_2.CentralError.parse(e);
        result = {
            status: types_1.eValidationStatus.failed,
            issues: [parsedError.message]
        };
    }
    return result;
}
exports.getValidationResult = getValidationResult;
function createGenericUserInteractiveSupport() {
    return new simpleUserInteractiveProgressReporterSupport_1.SimpleUserInteractiveProgressReporterSupport(translation_1.translation.PROGRESS__FAILED__CONTACT_SUPPORT__ACTION, wavesData_1.wavesData.processErrorContactSupport);
}
exports.createGenericUserInteractiveSupport = createGenericUserInteractiveSupport;
function createInstallUserInteractiveSupport() {
    return new simpleUserInteractiveProgressReporterSupport_1.SimpleUserInteractiveProgressReporterSupport(translation_1.translation.PROGRESS__FAILED__LEARN_MORE__ACTION, wavesData_1.wavesData.installErrorTroubleshooting);
}
exports.createInstallUserInteractiveSupport = createInstallUserInteractiveSupport;
function createUninstallUserInteractiveSupport() {
    return new simpleUserInteractiveProgressReporterSupport_1.SimpleUserInteractiveProgressReporterSupport(translation_1.translation.PROGRESS__FAILED__LEARN_MORE__ACTION, wavesData_1.wavesData.uninstallErrorTroubleshooting);
}
exports.createUninstallUserInteractiveSupport = createUninstallUserInteractiveSupport;
function pathsToPathValidationItem(recreateIfNotExist, ...paths) {
    return paths?.map(path => {
        return { path: path, recreateIfNotExist: recreateIfNotExist };
    }) || [];
}
async function getPathsToValidate() {
    let result = [];
    result.push(...pathsToPathValidationItem(true, osService_1.osService.wavesSoftwareRootPath, osService_1.osService.concatPath(osService_1.osService.appDataPath, "Waves Audio"), osService_1.osService.concatPath(osService_1.osService.appDataPath, "Waves Central"), osService_1.osService.dumpPath, osService_1.osService.wavesUserCachePath, osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Licenses"), osService_1.osService.wavesSharedDataPath));
    if (osService_1.osService.osType === types_3.eOSType.mac) {
        result.push(...pathsToPathValidationItem(true, "/Users/Shared/Waves", "/Library/Audio/Plug-Ins/WPAPI"));
        result.push(...pathsToPathValidationItem(true, "/Library/Application Support/Avid/Audio/Plug-Ins", "/Library/Application Support/Native Instruments/Service Center", "/Library/Application Support/Propellerhead Software/ReWire", "/Library/Audio/Plug-Ins/Components", "/Library/Audio/Plug-Ins/VST", "/Library/Audio/Plug-Ins/VST3"));
        result.push(...pathsToPathValidationItem(false, osService_1.osService.concatPath(osService_1.osService.homePath, "Library", "LaunchAgents")));
    }
    return result;
}
exports.getPathsToValidate = getPathsToValidate;
async function showItemInFolder(filePath) {
    if (osService_1.osService.osType === types_3.eOSType.mac) {
        await shellProcess_1.shellProcess.start(`open -R "${filePath}"`);
    }
    else {
        electron_1.shell.showItemInFolder(filePath);
    }
}
exports.showItemInFolder = showItemInFolder;
function isAppleSilicon() {
    return !!/Apple M(\d+)/.exec(osService_1.osService.metadata.cpuModel);
}
exports.isAppleSilicon = isAppleSilicon;
function rosettaExists() {
    return osService_1.osService.existsSync("/Library/Apple/usr/share/rosetta");
}
exports.rosettaExists = rosettaExists;
