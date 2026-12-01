"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseReportVersionResult = exports.resolveDataFile = exports.getEffectiveYamlFileVersion = exports.hasDataFilesForRepository = exports.tryParseErr = exports.canExecuteActionAsAdmin = exports.getLegacyInstlCommandForInstlRunScript = exports.getOnlineProductsGroupedMajorVersion = exports.getProductsGroupedByEngineAndMajorVersion = exports.getActionID = exports.getInstlBinaryPath = exports.INSTL_ACTIONS_THAT_REQUIRE_INTERNET_CONNECTION = exports.eInstlActionWeights = exports.END_OF_PHASE_ENTRY = void 0;
const types_1 = require("../../types");
const osService_1 = require("../../../os/osService");
const types_2 = require("../../../os/types");
const userSettings_1 = require("../../../configuration/user/userSettings");
const centralSettings_1 = require("../../../configuration/central/centralSettings");
const types_3 = require("./types");
const utils_1 = require("../../../utils");
const common_1 = require("../../../version/common");
const types_4 = require("../../../types");
const logger_1 = require("../../../log/logger");
const common_2 = require("../../common");
const instlActionFactory_1 = require("./actions/instlActionFactory");
exports.END_OF_PHASE_ENTRY = "--- Instl phase end ---";
var eInstlActionWeights;
(function (eInstlActionWeights) {
    eInstlActionWeights[eInstlActionWeights["instantaneous"] = 1] = "instantaneous";
    eInstlActionWeights[eInstlActionWeights["short"] = 2] = "short";
    eInstlActionWeights[eInstlActionWeights["long"] = 10] = "long";
})(eInstlActionWeights || (exports.eInstlActionWeights = eInstlActionWeights = {}));
exports.INSTL_ACTIONS_THAT_REQUIRE_INTERNET_CONNECTION = [
    types_3.eInstlActionType.createInstallerCopy,
    types_3.eInstlActionType.createInstallerSync,
    types_3.eInstlActionType.reportVersions,
    types_3.eInstlActionType.onlineInstall
];
function getInstlBinaryPath(installEngineType) {
    let instlName;
    switch (installEngineType) {
        case types_1.eInstallEngineType.legacyV9:
            instlName = "instl-V9";
            break;
        case types_1.eInstallEngineType.legacyV10:
            instlName = "instl-V10";
            break;
        case types_1.eInstallEngineType.latest:
        default:
            instlName = "instl";
    }
    if (osService_1.osService.osType === types_2.eOSType.windows) {
        instlName += ".exe";
    }
    let result;
    if (installEngineType === types_1.eInstallEngineType.latest) {
        let osName = osService_1.osService.osType === types_2.eOSType.mac ? "MacOS" : "Win64";
        result = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "bin", "instl.bundle", "Contents", osName, instlName);
    }
    else {
        result = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "bin", instlName);
    }
    return result;
}
exports.getInstlBinaryPath = getInstlBinaryPath;
function getActionID(repositoryMajorVersion, phase = instlActionFactory_1.eInstlActionPhase.none) {
    let prefix = repositoryMajorVersion > 0 ? `${repositoryMajorVersion}-` : "";
    let suffix = phase ? `-${phase}` : "";
    return `${prefix}${userSettings_1.userSettings.advancedMode.useSingleID ? "0" : (0, utils_1.dateFormat)(new Date(), centralSettings_1.centralSettings.digitsOnlyDateFormat)}${suffix}`;
}
exports.getActionID = getActionID;
function getProductsGroupedByEngineAndMajorVersion(products) {
    let result = [];
    for (let product of products) {
        let installEngine = product.repositoryKey > centralSettings_1.centralSettings.centralOneRepository ? types_1.eInstallEngineType.latest : types_1.eInstallEngineType.legacyV9;
        let version = product.repositoryKey;
        let element = result.find(g => g.installEngine === installEngine && g.majorVersion === version);
        if (element) {
            element.products.push(product);
        }
        else {
            result.push({ majorVersion: version, installEngine: installEngine, products: [product] });
        }
    }
    return result;
}
exports.getProductsGroupedByEngineAndMajorVersion = getProductsGroupedByEngineAndMajorVersion;
function getOnlineProductsGroupedMajorVersion(products) {
    return getProductsGroupedByEngineAndMajorVersion(products)
        .filter(g => g.installEngine === types_1.eInstallEngineType.latest)
        .sort((a, b) => a.majorVersion - b.majorVersion);
}
exports.getOnlineProductsGroupedMajorVersion = getOnlineProductsGroupedMajorVersion;
function getLegacyInstlCommandForInstlRunScript(installEngine, command, inputFileName, outputFileName, bufferFileName) {
    return `"${getInstlBinaryPath(installEngine)}" ${command} --in "${inputFileName}" --out "${outputFileName}" --run >> "${bufferFileName}" 2>&1`;
}
exports.getLegacyInstlCommandForInstlRunScript = getLegacyInstlCommandForInstlRunScript;
function canExecuteActionAsAdmin() {
    return osService_1.osService.osType === types_2.eOSType.windows ||
        ((0, common_1.compareVersions)(osService_1.osService.osVersion, (0, common_1.extractVersionFromString)(types_4.MAC_OS_VERSION_THAT_DONT_USE_SUDO)) < 0);
}
exports.canExecuteActionAsAdmin = canExecuteActionAsAdmin;
function tryParseErr(stderr) {
    let possibleJsonErrorString = stderr;
    if (stderr?.centralParsedError && stderr.message && !stderr.object) {
        possibleJsonErrorString = stderr.message;
    }
    try {
        let matches = /---\s*(.+?)\s*\.\.\./s.exec(possibleJsonErrorString?.toString());
        if (matches && matches.length > 1) {
            possibleJsonErrorString = (0, utils_1.tryParse)(matches[1].trim()) || JSON.stringify({ stderr: matches[1].trim() });
        }
        else {
            matches = /{"\s*(.+)\s*"}/.exec(possibleJsonErrorString?.toString());
            if (matches && matches.length > 0) {
                possibleJsonErrorString = (0, utils_1.tryParse)(matches[0]) || JSON.stringify({ stderr: matches[0] });
            }
        }
    }
    catch (e) {
    }
    let parsedError = possibleJsonErrorString ? types_4.CentralError.parse(possibleJsonErrorString) : stderr;
    return types_4.CentralError.clone({ ...parsedError, object: parsedError.object ?? types_4.CentralError.parse(stderr) });
}
exports.tryParseErr = tryParseErr;
function hasDataFilesForRepository(repositoryKey) {
    return !!resolveDataFileHelper(`V${repositoryKey}.yaml`);
}
exports.hasDataFilesForRepository = hasDataFilesForRepository;
function getEffectiveYamlFileVersion(repositoryKey) {
    return hasDataFilesForRepository(repositoryKey) ? repositoryKey.toString() : "X";
}
exports.getEffectiveYamlFileVersion = getEffectiveYamlFileVersion;
function resolveDataFile(path) {
    let result = resolveDataFileHelper(path);
    if (!result) {
        throw new Error(`Missing required data file ${path}`);
    }
    return result;
}
exports.resolveDataFile = resolveDataFile;
function resolveDataFileHelper(path) {
    let defaultLocation = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", path);
    let dynamicDataLocation = osService_1.osService.concatPath(osService_1.osService.internalCachePath, "data", path);
    let advSettingsDataFolder = osService_1.osService.concatPath(userSettings_1.userSettings.advancedMode.dynamicDataFolder, path);
    let possibleDataPathByOrder = [advSettingsDataFolder, defaultLocation, dynamicDataLocation];
    for (let fullPath of possibleDataPathByOrder) {
        if (osService_1.osService.existsSync(fullPath)) {
            logger_1.logger.verbose("common::resolveDataFileHelper data file", path, "resolved to", fullPath);
            return fullPath;
        }
    }
    return "";
}
function parseReportVersionResult(repositoryKey, reportedVersionsArray) {
    logger_1.logger.verbose(`parseReportVersionResult repository ${repositoryKey} products count ${reportedVersionsArray.length}`);
    return reportedVersionsArray.map(reportedVersion => {
        return {
            repositoryKey: repositoryKey,
            iid: reportedVersion[0],
            guid: reportedVersion[1],
            name: reportedVersion[2],
            installedBinary: reportedVersion[3] === common_2.INSTL_NO_VALUE ? undefined : (0, common_1.extractVersionFromString)(reportedVersion[3]),
            latestBinary: reportedVersion[4] === common_2.INSTL_NO_VALUE ? undefined : (0, common_1.extractVersionFromString)(reportedVersion[4]),
            uninstallGuid: reportedVersion[5]
        };
    });
}
exports.parseReportVersionResult = parseReportVersionResult;
