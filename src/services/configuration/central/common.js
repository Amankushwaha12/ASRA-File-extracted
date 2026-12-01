"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUnsupportedRepositoryInfo = exports.getMaxCompatibleRepository = exports.isSystemCompatible = exports.getMaxRequiredOSByRepositoryKeys = exports.getMinRequiredOSByRepositoryKeys = exports.DUMMY_MAX_VERSION = exports.VERSION_DATA_FILE_NAME = exports.BUCKET_NAME = void 0;
const lodash_1 = require("lodash");
const centralSettings_1 = require("./centralSettings");
const types_1 = require("../../version/types");
const common_1 = require("../../version/common");
const osService_1 = require("../../os/osService");
exports.BUCKET_NAME = "central";
exports.VERSION_DATA_FILE_NAME = "versionsData.json";
exports.DUMMY_MAX_VERSION = new types_1.Version(1000, 0, 0, 0);
function getMinRequiredOSByRepositoryKeys(osType, repositoryKeys) {
    let maxVersion = (0, lodash_1.max)(repositoryKeys) || 0;
    let requirements = [...centralSettings_1.centralSettings.onlineProducts, ...centralSettings_1.centralSettings.legacyProducts].find(o => o.repositoryKey === maxVersion)
        || centralSettings_1.centralSettings.legacyProducts[0];
    return requirements[osType].min;
}
exports.getMinRequiredOSByRepositoryKeys = getMinRequiredOSByRepositoryKeys;
function getMaxRequiredOSByRepositoryKeys(osType, repositoryKeys) {
    let minVersion = (0, lodash_1.min)(repositoryKeys) || 0;
    let requirements = [...centralSettings_1.centralSettings.onlineProducts, ...centralSettings_1.centralSettings.legacyProducts].find(o => o.repositoryKey === minVersion);
    return requirements?.[osType].max ?? exports.DUMMY_MAX_VERSION;
}
exports.getMaxRequiredOSByRepositoryKeys = getMaxRequiredOSByRepositoryKeys;
function isSystemCompatible(osType, osVersion, repositoryKeys) {
    let minOSVersion = getMinRequiredOSByRepositoryKeys(osType, repositoryKeys);
    let maxOVersion = getMaxRequiredOSByRepositoryKeys(osType, repositoryKeys);
    return (0, common_1.compareVersions)(maxOVersion, osVersion) >= 0 && (0, common_1.compareVersions)(minOSVersion, osVersion) <= 0;
}
exports.isSystemCompatible = isSystemCompatible;
function getMaxCompatibleRepository(osType, osVersion) {
    const supported = [...centralSettings_1.centralSettings.onlineProducts, ...centralSettings_1.centralSettings.legacyProducts]
        .filter(o => !o[osType].min || (0, common_1.compareVersions)(o[osType].min, osVersion) <= 0);
    return Math.max(...supported.map(repo => repo.repositoryKey));
}
exports.getMaxCompatibleRepository = getMaxCompatibleRepository;
function getUnsupportedRepositoryInfo(productRepositoryKeys) {
    let allRepositoryVersions = [...centralSettings_1.centralSettings.onlineProducts.map(op => op.repositoryKey),
        ...centralSettings_1.centralSettings.legacyProducts.map(r => r.repositoryKey)].sort((a, b) => b - a);
    let unsupportedRepositoryVersions = new Set();
    let maxRequiredRepository = Math.max(...productRepositoryKeys);
    let showGetCompatibleVersion = false;
    for (let repositoryVersion of allRepositoryVersions) {
        let minRequiredOS = getMinRequiredOSByRepositoryKeys(osService_1.osService.osType, [repositoryVersion]);
        let maxRequiredOS = getMaxRequiredOSByRepositoryKeys(osService_1.osService.osType, [repositoryVersion]);
        if ((0, common_1.compareVersions)(minRequiredOS, osService_1.osService.osVersion) > 0 || (0, common_1.compareVersions)(maxRequiredOS, osService_1.osService.osVersion) < 0) {
            if (repositoryVersion === maxRequiredRepository && (0, common_1.compareVersions)(minRequiredOS, osService_1.osService.osVersion) > 0) {
                showGetCompatibleVersion = true;
            }
            unsupportedRepositoryVersions.add(repositoryVersion);
        }
    }
    let unsupportedRepositories = [...unsupportedRepositoryVersions].filter((key) => productRepositoryKeys.has(key));
    return { keys: unsupportedRepositories, showGetCompatibleVersion };
}
exports.getUnsupportedRepositoryInfo = getUnsupportedRepositoryInfo;
