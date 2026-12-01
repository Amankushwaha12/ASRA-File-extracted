"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.computeSubscriptionUpdates = exports.EMPTY_DATA = exports.EMPTY_INSTALLATIONS = void 0;
const common_1 = require("../../../session/common");
const types_1 = require("./types");
const types_2 = require("../../../services/configuration/central/types");
const productGuidsStore_1 = require("../../../products/stores/productGuidsStore");
const common_2 = require("../../products/common");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
const common_3 = require("../../../services/configuration/central/common");
const osService_1 = require("../../../services/os/osService");
const uninstalledProductsStore_1 = require("../../../products/stores/uninstalledProductsStore");
exports.EMPTY_INSTALLATIONS = {
    majorVersion: 0,
    tier: types_2.eSubscriptionTier.none
};
exports.EMPTY_DATA = {
    installedPercentage: 0, isInstalled: false, update: types_1.eUpdateType.none, activated: false, canBeActivated: false, activatedTier: types_2.eSubscriptionTier.none, samplesInstalled: false, highestInstallation: { majorVersion: 0, tier: types_2.eSubscriptionTier.none }
};
function computeSubscriptionUpdates(allProducts, connectedDevices) {
    const newContent = [];
    const binaryUpdates = [];
    const atbUpdates = [];
    const missingSamplesByParentProduct = new Set();
    const activatedSubscriptionProducts = allProducts.filter(p => [types_2.eSubscriptionTier.partial, types_2.eSubscriptionTier.full].includes(p.sbsTierType) &&
        p.licenses.some(l => !l.isExpired && connectedDevices.has(l.deviceID)));
    const activatedTier = activatedSubscriptionProducts.length > 0
        ? Math.max(...activatedSubscriptionProducts.map(p => p.sbsTierType))
        : types_2.eSubscriptionTier.none;
    let metadata = { ...exports.EMPTY_DATA, highestInstallation: { ...exports.EMPTY_INSTALLATIONS }, activatedTier };
    const sbsProducts = (0, common_1.getSubscriptionProductsFromCollection)(allProducts);
    sbsProducts.sort((a, b) => (a.majorVersion !== b.majorVersion) ? a.majorVersion - b.majorVersion : a.sbsTierType - b.sbsTierType);
    const highTier = sbsProducts.filter(prod => prod.sbsTierType == types_2.eSubscriptionTier.full && prod.majorVersion == centralSettings_1.centralSettings.maxReleasedVersion)[0] ?? null;
    if (highTier) {
        for (let sbsProduct of sbsProducts) {
            metadata = updateInstallInfo(sbsProduct, allProducts, metadata, newContent, binaryUpdates, atbUpdates, missingSamplesByParentProduct);
        }
    }
    return { newContent, binaryUpdates, atbUpdates, metadata, highTier, sbsProducts, missingSamplesByParentProduct };
}
exports.computeSubscriptionUpdates = computeSubscriptionUpdates;
function shouldShowAsNewVersionUpdate(sbsProduct, activatedTier) {
    if (!sbsProduct.isLicensed) {
        return false;
    }
    return activatedTier === types_2.eSubscriptionTier.none || activatedTier === sbsProduct.sbsTierType;
}
function filterUninstalledProducts(products) {
    return products.filter(product => !uninstalledProductsStore_1.uninstalledProductsStore.hasProduct(product));
}
function updateInstallInfo(sbsProduct, allKnownProducts, metadata, newContent, binaryUpdates, atbUpdates, missingSamplesByParentProduct) {
    let highestInstallation = metadata.highestInstallation;
    let isInstalled = metadata.isInstalled;
    let installedPercentage = metadata.installedPercentage;
    let updateType = metadata.update;
    let installedGuids = productGuidsStore_1.productGuidsStore.getInstalledGuids(sbsProduct.repositoryKey);
    let samplesInstalled = metadata.samplesInstalled;
    let sbsProductGuids = sbsProduct.getGuids();
    let allKnownRepositoryProducts = allKnownProducts.filter(p => p.repositoryKey === sbsProduct.repositoryKey &&
        p.getGuids().every(prod => sbsProductGuids.includes(prod)));
    let isTierActivatedOnConnectedDevice = metadata.activatedTier !== types_2.eSubscriptionTier.none &&
        metadata.activatedTier >= sbsProduct.sbsTierType;
    if (sbsProduct.serverVersion.versionID) {
        let missingProducts = [];
        let highestSupportedVersion = (0, common_3.getMaxCompatibleRepository)(osService_1.osService.osType, osService_1.osService.osVersion);
        installedPercentage = (0, common_2.getInstalledPercentageForBundle)(sbsProduct.serverVersion.versionID, sbsProduct.repositoryKey, sbsProductGuids, installedGuids, allKnownRepositoryProducts, true, missingProducts);
        if (installedPercentage > 75.0) {
            if (installedPercentage >= 100.0) {
                isInstalled = true;
            }
            if (updateType == types_1.eUpdateType.newVersion) {
                if (highestInstallation.tier == sbsProduct.sbsTierType && highestInstallation.majorVersion <= sbsProduct.majorVersion) {
                    updateType = types_1.eUpdateType.none;
                }
            }
            let isNewVersionCandidate = (updateType != types_1.eUpdateType.newVersion || highestInstallation.tier < sbsProduct.sbsTierType) &&
                sbsProduct.majorVersion < highestSupportedVersion && highestInstallation.majorVersion < highestSupportedVersion &&
                shouldShowAsNewVersionUpdate(sbsProduct, metadata.activatedTier);
            if (isNewVersionCandidate) {
                missingProducts = filterUninstalledProducts(allKnownProducts.filter(prod => prod.sbsTierType === sbsProduct.sbsTierType && prod.majorVersion === centralSettings_1.centralSettings.maxReleasedVersion));
                if (missingProducts.length > 0) {
                    updateType = types_1.eUpdateType.newVersion;
                }
                if (isTierActivatedOnConnectedDevice && missingProducts.length > 0) {
                    newContent.push(...missingProducts);
                }
                highestInstallation.tier = highestInstallation.tier === types_2.eSubscriptionTier.full ? highestInstallation.tier : sbsProduct.sbsTierType;
                highestInstallation.majorVersion = highestInstallation.majorVersion === highestSupportedVersion ? highestInstallation.majorVersion : sbsProduct.majorVersion;
            }
            else if (updateType != types_1.eUpdateType.newVersion) {
                missingProducts = filterUninstalledProducts(missingProducts);
                if (missingProducts.length > 0) {
                    updateType = updateType === types_1.eUpdateType.none ? types_1.eUpdateType.newContent : types_1.eUpdateType.both;
                    if (isTierActivatedOnConnectedDevice) {
                        newContent.push(...missingProducts);
                    }
                }
                else {
                    installedPercentage = 100.0;
                }
                highestInstallation.tier = sbsProduct.sbsTierType;
                highestInstallation.majorVersion = sbsProduct.majorVersion;
            }
        }
    }
    if (sbsProduct.sbsTierType === types_2.eSubscriptionTier.full) {
        if (updateType != types_1.eUpdateType.newVersion && (isInstalled || installedPercentage > 75.0)) {
            binaryUpdates.push(...allKnownRepositoryProducts.filter(p => (0, common_2.doesProductHasBinaryUpdate)(p)));
            if (binaryUpdates.length > 0) {
                if (binaryUpdates.every(bu => bu.isApplication)) {
                    binaryUpdates.splice(0, binaryUpdates.length);
                }
                else {
                    updateType = updateType === types_1.eUpdateType.none ? types_1.eUpdateType.binary : types_1.eUpdateType.both;
                }
            }
        }
        else if (updateType === types_1.eUpdateType.newVersion) {
            allKnownRepositoryProducts.forEach(product => {
                let newProduct = (0, common_2.findProductAtbUpdate)(product, allKnownProducts);
                newProduct && atbUpdates.push([product, newProduct]);
            });
        }
    }
    let samplesInstallStatus = (0, common_2.getSamplesInstallStatus)(sbsProduct, installedGuids);
    for (let key of samplesInstallStatus.keys()) {
        if (!samplesInstallStatus.get(key)) {
            samplesInstalled = false;
            missingSamplesByParentProduct.add(key);
        }
    }
    return {
        ...metadata, highestInstallation, isInstalled,
        installedPercentage: installedPercentage,
        update: updateType, samplesInstalled: samplesInstalled
    };
}
