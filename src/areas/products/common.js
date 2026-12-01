"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.phraseSearchResultsNarration = exports.shouldShowInstallAgain = exports.getProductInfoFromUrlCode = exports.findProductAtbUpdate = exports.doesProductHasBinaryUpdate = exports.areProductsSystemCompatible = exports.getMissingProductsByGuid = exports.getInstalledPercentageForBundle = exports.areAllSamplesInstalled = exports.getSamplesInstallStatus = exports.PRODUCT_GROUP_NAMES_HELPER = exports.injectChildLicensesToSortedCollection = exports.validateInstallOptions = exports.areSelectedProductsActivatedAndHaveSelectedLicenses = exports.validateRequiredSpace = exports.validateRequiredSpaceForSubscription = exports.SEARCH_RESULTS_NARRATION_DEBOUNCE_MS = exports.MIN_INSTALL_SIZE_FOR_PLUGINS = exports.MIN_INSTALL_SIZE_FOR_CREATIVE_ACCESS = void 0;
const types_1 = require("./types");
const disk_1 = require("../../services/disk/disk");
const translation_1 = require("../../services/translation/translation");
const session_1 = require("../../session/session");
const freeSpaceValidator_1 = require("../../services/centralProcesses/validators/freeSpaceValidator");
const common_1 = require("../../session/common");
const logger_1 = require("../../services/log/logger");
const common_2 = require("../../services/version/common");
const common_3 = require("../../products/common");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const utils_1 = require("../utils");
const common_4 = require("../../services/configuration/central/common");
const utils_2 = require("../../services/utils");
const osService_1 = require("../../services/os/osService");
exports.MIN_INSTALL_SIZE_FOR_CREATIVE_ACCESS = 20;
exports.MIN_INSTALL_SIZE_FOR_PLUGINS = 4;
exports.SEARCH_RESULTS_NARRATION_DEBOUNCE_MS = 1500;
async function validateRequiredSpaceForSubscription(requiredSpace, installPath, samplesPath) {
    let result = {
        value: { requiredGB: 0, availableGB: 0 },
        isValid: true,
        message: ""
    };
    if (requiredSpace.samples === 0 || disk_1.disk.areSameDriveSync(installPath, samplesPath)) {
        let freeSpace = await disk_1.disk.getFreeSpaceGB(installPath);
        if (freeSpace < requiredSpace.total) {
            result = {
                isValid: false, value: { requiredGB: requiredSpace.total, availableGB: freeSpace },
                message: translation_1.translation.PRODUCTS__NOT_ENOUGH_FREE_SPACE_MESSAGE
            };
        }
    }
    else {
        let freeSpaceForSamples = await disk_1.disk.getFreeSpaceGB(samplesPath);
        if (freeSpaceForSamples < requiredSpace.samples) {
            result = {
                isValid: false, value: { requiredGB: requiredSpace.samples, availableGB: freeSpaceForSamples },
                message: translation_1.translation.PRODUCTS__NOT_ENOUGH_FREE_SPACE_MESSAGE
            };
        }
        else {
            let freeSpaceForPlugins = await disk_1.disk.getFreeSpaceGB(installPath);
            if (freeSpaceForPlugins < requiredSpace.products) {
                result = {
                    isValid: false, value: { requiredGB: requiredSpace.products, availableGB: freeSpaceForPlugins },
                    message: translation_1.translation.PRODUCTS__NOT_ENOUGH_FREE_SPACE_MESSAGE
                };
            }
        }
    }
    return result;
}
exports.validateRequiredSpaceForSubscription = validateRequiredSpaceForSubscription;
async function validateRequiredSpace(productsCollection, installOptions) {
    let result = {
        value: { requiredGB: 0, availableGB: 0 },
        isValid: true,
        message: ""
    };
    if (!productsCollection.hasSelected() || installOptions.installType === types_1.eSoftwareInstallOptions.licensesOnly) {
        return result;
    }
    let requiredSpace = productsCollection.getRequiredSpace();
    if (requiredSpace.products <= 0 && requiredSpace.samples <= 0) {
        return result;
    }
    if (installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller) {
        if (requiredSpace.products === freeSpaceValidator_1.SPACE_REQUIRED_FOR_INSTALLATION_OF_PRODUCTS) {
            requiredSpace = {
                products: requiredSpace.products / 2, samples: requiredSpace.samples,
                total: requiredSpace.products / 2 + requiredSpace.samples
            };
        }
        let freeSpace = await disk_1.disk.getFreeSpaceGB(installOptions.targetPath.value);
        if (freeSpace < requiredSpace.total) {
            result = {
                isValid: false,
                value: { requiredGB: requiredSpace.total, availableGB: freeSpace },
                message: translation_1.translation.PRODUCTS__NOT_ENOUGH_FREE_SPACE_MESSAGE
            };
        }
    }
    else if (requiredSpace.samples === 0) {
        let freeSpace = await disk_1.disk.getFreeSpaceGB(session_1.session.mainDevice ? session_1.session.mainDevice.path : "");
        if (freeSpace < requiredSpace.total) {
            result = {
                isValid: false, value: { requiredGB: requiredSpace.total, availableGB: freeSpace },
                message: translation_1.translation.PRODUCTS__NOT_ENOUGH_FREE_SPACE_MESSAGE
            };
        }
    }
    else if (disk_1.disk.areSameDriveSync(installOptions.targetPath.value, installOptions.instrumentsDataFolder.value)) {
        let freeSpace = await disk_1.disk.getFreeSpaceGB(installOptions.targetPath.value);
        if (freeSpace < requiredSpace.total) {
            result = {
                isValid: false, value: { requiredGB: requiredSpace.total, availableGB: freeSpace },
                message: translation_1.translation.PRODUCTS__NOT_ENOUGH_FREE_SPACE_MESSAGE
            };
        }
    }
    else {
        let freeSpace = await disk_1.disk.getFreeSpaceGB(installOptions.instrumentsDataFolder.value);
        if (freeSpace < requiredSpace.samples) {
            result = {
                isValid: false, value: { requiredGB: requiredSpace.samples, availableGB: freeSpace },
                message: translation_1.translation.PRODUCTS__NOT_ENOUGH_FREE_SPACE_MESSAGE
            };
        }
        else {
            freeSpace = await disk_1.disk.getFreeSpaceGB(installOptions.targetPath.value);
            if (freeSpace < requiredSpace.products) {
                result = {
                    isValid: false, value: { requiredGB: requiredSpace.products, availableGB: freeSpace },
                    message: translation_1.translation.PRODUCTS__NOT_ENOUGH_FREE_SPACE_MESSAGE
                };
            }
        }
    }
    return result;
}
exports.validateRequiredSpace = validateRequiredSpace;
function areSelectedProductsActivatedAndHaveSelectedLicenses(selectedProducts, deviceID) {
    return selectedProducts.some(product => product.metadata.activated &&
        product.metadata.licensesMetadata.some(license => license.deviceID === deviceID) &&
        product.metadata.licensesMetadata.some(license => license.selected));
}
exports.areSelectedProductsActivatedAndHaveSelectedLicenses = areSelectedProductsActivatedAndHaveSelectedLicenses;
function validateInstallOptions(installOptions, selectedProducts) {
    let result = true;
    if (installOptions.installType === types_1.eSoftwareInstallOptions.install && !installOptions.instrumentsDataFolder.isValid) {
        result = !selectedProducts.some(p => p.metadata.selectedSampleTypes.size > 0);
    }
    if (result && (0, utils_1.isSampleLibraryEnabled)() && installOptions.missingSampleLibraries === types_1.eInstallationConfirmationStatus.required) {
        if (installOptions.installType !== types_1.eSoftwareInstallOptions.licensesOnly &&
            selectedProducts.some(sp => sp.metadata.hasSamples &&
                sp.metadata.selectedSampleTypes.size === 0 && (installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller || !sp.metadata.areSamplesInstalled) &&
                !sp.metadata.areSamplesCovered)) {
            result = false;
        }
    }
    if (result) {
        result = installOptions.requireSpaceValidation.isValid;
    }
    if (result) {
        result = installOptions.alreadyExistInstallerInPath !== types_1.eInstallationConfirmationStatus.required;
    }
    if (result && installOptions.targetLicenseDeviceID !== common_1.DUMMY_DEVICE.id && installOptions.duplicatedLicenses === types_1.eInstallationConfirmationStatus.required &&
        installOptions.installType !== types_1.eSoftwareInstallOptions.installRemotely) {
        result = !areSelectedProductsActivatedAndHaveSelectedLicenses(selectedProducts, installOptions.targetLicenseDeviceID);
    }
    return result;
}
exports.validateInstallOptions = validateInstallOptions;
function injectChildLicensesToSortedCollection(licensesMetadata, childLicensesMetadata) {
    for (let childLicense of childLicensesMetadata) {
        let injectIndex = licensesMetadata.findIndex(parent => parent.serialNumber && parent.serialNumber === childLicense.parentSerialNumber);
        if (injectIndex < 0) {
            injectIndex = licensesMetadata.length;
        }
        licensesMetadata.splice(injectIndex + 1, 0, childLicense);
    }
}
exports.injectChildLicensesToSortedCollection = injectChildLicensesToSortedCollection;
exports.PRODUCT_GROUP_NAMES_HELPER = {
    get myProducts() {
        return translation_1.translation.PRODUCTS__MY_PRODUCTS__TAB__TITLE;
    },
    get creativeAccess() {
        return translation_1.translation.PRODUCTS__SUBSCRIPTIONS__TAB__TITLE;
    },
    get applications() {
        return translation_1.translation.PRODUCTS__APPLICATIONS__TAB__TITLE;
    },
    get allProducts() {
        return translation_1.translation.PRODUCTS__ALL_PRODUCTS__TAB__TITLE;
    },
    get uninstall() {
        return translation_1.translation.PRODUCTS__UNINSTALL__TAB__TITLE;
    },
    get offline() {
        return translation_1.translation.NO_NETWORK__OFFLINE__ALT_TEXT;
    }
};
function getSamplesInstallStatus(product, installedGuids) {
    let result = new Map();
    if (product.relatedProducts.length === 0) {
        return result;
    }
    for (let rp of product.relatedProducts) {
        if (rp.installInfo.parentProductID === 0) {
            logger_1.logger.warn(`common::getSamplesInstallStatus related product [${rp.relatedProductName}] with no parentProductID`);
            continue;
        }
        else if (rp.relatedProductGuids.length === 0) {
            logger_1.logger.warn(`common::getSamplesInstallStatus related product [${rp.relatedProductName}] with no guids`);
            continue;
        }
        if (!result.has(rp.installInfo.parentProductID)) {
            result.set(rp.installInfo.parentProductID, false);
        }
        if (!result.get(rp.installInfo.parentProductID)) {
            result.set(rp.installInfo.parentProductID, rp.relatedProductGuids.every(guid => installedGuids.has(guid)));
        }
    }
    return result;
}
exports.getSamplesInstallStatus = getSamplesInstallStatus;
function areAllSamplesInstalled(product, installedGuids) {
    let sampleInstallationStatus = getSamplesInstallStatus(product, installedGuids);
    if (sampleInstallationStatus.size === 0) {
        return false;
    }
    return [...sampleInstallationStatus.values()].every(installed => installed);
}
exports.areAllSamplesInstalled = areAllSamplesInstalled;
function getInstalledPercentageForBundle(versionID, repositoryKey, guids, installedGuids, allProducts, isSbsTier, outMissingProducts) {
    let result = 0;
    let totalGuids = 0;
    let installedCount = 0;
    if (guids.length === 0) {
        return 0;
    }
    let missingGuids = new Set();
    const atomicProductMatchesGuid = (p, guid) => !p.isBundle && p.repositoryKey === repositoryKey && p.hasGuid(guid);
    for (let guid of guids) {
        if (guid === common_3.ARTIST_GUID) {
            continue;
        }
        if (installedGuids.has(guid)) {
            installedCount++;
        }
        else {
            if (osService_1.osService.metadata.isAIO && allProducts.find(p => !p.isAioAllowed && atomicProductMatchesGuid(p, guid)) ||
                osService_1.osService.metadata.isVenue && allProducts.find(p => !p.isVenueAllowed && atomicProductMatchesGuid(p, guid))) {
                continue;
            }
            missingGuids.add(guid);
        }
        totalGuids++;
    }
    if (installedCount === totalGuids) {
        result = 100.0;
    }
    else if (totalGuids > 0) {
        result = Math.floor(installedCount * 100.0 / totalGuids);
        if (missingGuids.size > 0) {
            logger_1.logger.verbose(`common::getInstalledPercentageForBundle missing guids for versionID ${versionID} has ${installedCount} out of ${totalGuids} missing:`, [...missingGuids.values()].join("|"));
        }
    }
    if (result > 75.0 && isSbsTier) {
        outMissingProducts.push(...getMissingProductsByGuid(allProducts, missingGuids).filter(p => !p.isSampleLibrary));
        if (outMissingProducts.length == 0) {
            result = 100.0;
        }
    }
    return result;
}
exports.getInstalledPercentageForBundle = getInstalledPercentageForBundle;
function getMissingProductsByGuid(products, missingGuids) {
    let result = [];
    if (missingGuids.size > 0) {
        for (let p of products) {
            let guids = p.getGuids().filter(g => g !== common_3.ARTIST_GUID);
            if (guids.length !== 1) {
                continue;
            }
            if (missingGuids.has(guids[0])) {
                result.push(p);
            }
        }
    }
    return result;
}
exports.getMissingProductsByGuid = getMissingProductsByGuid;
function areProductsSystemCompatible(osType, osVersion, products) {
    return (0, common_4.isSystemCompatible)(osType, osVersion, products
        .filter(p => !p.isApplication && !p.isSGApplication)
        .map(p => p.repositoryKey));
}
exports.areProductsSystemCompatible = areProductsSystemCompatible;
function doesProductHasBinaryUpdate(product) {
    if (!product.isInstalled || !product.canBeInstalled || !product.serverVersion || !product.serverVersion.binaryVersion) {
        return false;
    }
    let serverVersion = product.serverVersion.binaryVersion;
    return product.installations.some(installation => {
        if (installation.installedVersion.major === 0) {
            return false;
        }
        return (0, common_2.compareVersions)(serverVersion, installation.installedVersion) !== 0;
    });
}
exports.doesProductHasBinaryUpdate = doesProductHasBinaryUpdate;
function findProductAtbUpdate(product, allKnownProducts) {
    if (!product.isInstalled || !product.canBeInstalled || product.majorVersion >= centralSettings_1.centralSettings.maxReleasedVersion) {
        return null;
    }
    let newProduct = allKnownProducts.find(p => p.repositoryKey === centralSettings_1.centralSettings.maxReleasedVersion &&
        p.serverVersion && p.serverVersion.binaryVersion && p.name === product.name);
    if (newProduct) {
        return newProduct;
    }
    return null;
}
exports.findProductAtbUpdate = findProductAtbUpdate;
const PRODUCT_CODE_REGEX = /([0-9]+)(-v[0-9]+)?/;
function getProductInfoFromUrlCode(code) {
    let matches = PRODUCT_CODE_REGEX.exec(code);
    if (matches) {
        return { id: parseInt(matches[1], 10), majorVersion: matches[2] ? parseInt(matches[2].slice(2), 10) : undefined };
    }
    return null;
}
exports.getProductInfoFromUrlCode = getProductInfoFromUrlCode;
function shouldShowInstallAgain(targetLicenseDeviceID, selectedProducts) {
    return targetLicenseDeviceID !== common_1.DUMMY_DEVICE.id &&
        selectedProducts.every(sp => sp.metadata.isInstalled && !sp.metadata.hasBinaryUpdate && sp.metadata.licensesMetadata.some(l => l.selected));
}
exports.shouldShowInstallAgain = shouldShowInstallAgain;
function phraseSearchResultsNarration(numResults, itemSingleText, itemPluralText, notFoundText) {
    return numResults > 0
        ? (0, utils_2.stringFormat)(translation_1.translation.GENERAL__NUMBER_OF_RESULTS_FOUND, numResults.toString(), (numResults > 1) ? itemPluralText : itemSingleText)
        : notFoundText;
}
exports.phraseSearchResultsNarration = phraseSearchResultsNarration;
