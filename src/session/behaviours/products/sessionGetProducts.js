"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionGetProducts = void 0;
const logger_1 = require("../../../services/log/logger");
const promiseFactory_1 = require("../../../services/async/promiseFactory");
const types_1 = require("../../../services/async/types");
const eventHandler_1 = require("../../../services/async/eventHandler");
const types_2 = require("../../../services/types");
const uniqueProductCollection_1 = require("../../../products/uniqueProductCollection");
const decorators_1 = require("../../../services/decorators/decorators");
const types_3 = require("../../../products/types");
const productGuidsStore_1 = require("../../../products/stores/productGuidsStore");
const bundleContentStore_1 = require("../../../products/stores/bundleContentStore");
const translation_1 = require("../../../services/translation/translation");
const osService_1 = require("../../../services/os/osService");
const common_1 = require("../../../services/version/common");
const common_2 = require("../../../products/common");
const common_3 = require("../../../services/instl/common");
const utils_1 = require("../../../services/utils");
const common_4 = require("./common");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
const lodash_1 = require("lodash");
const userSettings_1 = require("../../../services/configuration/user/userSettings");
const types_4 = require("../../../services/os/types");
const relatedProductsStore_1 = require("../../../products/stores/relatedProductsStore");
const utils_2 = require("../../../areas/utils");
const MONITOR_INTERVAL_MS = 15000;
class SessionGetProducts {
    constructor(offlineBehaviours, onlineBehaviours) {
        this.offlineBehaviours = offlineBehaviours;
        this.onlineBehaviours = onlineBehaviours;
        this.onDone = new eventHandler_1.EventHandler();
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
    }
    async getProducts(sessionData, requestType) {
        let maxProgress = this.getMaxProgress(sessionData);
        let doneCount = 0;
        let behavioursToRun = [...this.offlineBehaviours, ...(sessionData.loggedIn ? this.onlineBehaviours : [])];
        let mergedProducts = [];
        let mergedLicenseFiles = [];
        let started = new Date();
        let monitorInterval;
        try {
            let tempProducts = new uniqueProductCollection_1.UniqueProductCollection();
            let tempLicenseFiles = [];
            let authoritativeDeviceNameKeys = new Set();
            let remainingBehaviours = new Set(behavioursToRun.map(b => b.description));
            monitorInterval = setInterval(() => {
                if (remainingBehaviours.size) {
                    logger_1.logger.warn("SessionGetProducts::getProducts the following behaviours did not complete yet", [...remainingBehaviours.values()].join(", "));
                }
            }, MONITOR_INTERVAL_MS);
            await SessionGetProducts.updateStore("RelatedProductsStore", () => relatedProductsStore_1.relatedProductStore.update(sessionData));
            await SessionGetProducts.updateStore("BundleContentStore", () => bundleContentStore_1.bundleContentStore.update(sessionData));
            let promises = behavioursToRun.map(behaviour => behaviour.getProducts(sessionData, requestType)
                .then(r => {
                logger_1.logger.verbose("SessionGetProducts::getProducts", behaviour.description, "completed");
                return r;
            })
                .catch(err => {
                logger_1.logger.error("SessionGetProducts::getProducts failed to get products", behaviour.description, types_2.CentralError.parse(err));
                return { products: [], licenseFiles: [] };
            })
                .then(res => {
                remainingBehaviours.delete(behaviour.description);
                return this.mergeProductCollectionAndReportProgress(res.products, res.licenseFiles, tempProducts, tempLicenseFiles, Math.round(++doneCount * 100.0 / maxProgress), !!behaviour.isAuthoritativeDeviceNameSource, authoritativeDeviceNameKeys);
            }));
            await (0, promiseFactory_1.whenAll)(promises);
            clearInterval(monitorInterval);
            mergedProducts = tempProducts.getAll();
            mergedLicenseFiles = tempLicenseFiles;
            if (sessionData.loggedIn) {
                this.updateOnlineVersions(mergedProducts);
            }
            productGuidsStore_1.productGuidsStore.setInstalledGuids(mergedProducts);
            await SessionGetProducts.updateStore("ProductGuidsStore", () => productGuidsStore_1.productGuidsStore.update(sessionData, mergedProducts));
            relatedProductsStore_1.relatedProductStore.updateParentRelations(mergedProducts);
            await this.logUpdates(sessionData, mergedProducts);
            mergedProducts = this.handleMisreportedProductsAndUpdates(mergedProducts);
        }
        catch (err) {
            monitorInterval && clearInterval(monitorInterval);
            logger_1.logger.error("SessionGetProducts::getProducts failed", types_2.CentralError.parse(err).message);
        }
        this.onDone.notify({
            success: true,
            title: translation_1.translation.PRODUCTS__SCAN_PRODUCTS__COMPLETED,
            description: "",
            duration: (0, utils_1.getElapsedTime)(started)
        });
        return {
            products: mergedProducts,
            licenseFiles: mergedLicenseFiles
        };
    }
    static async updateStore(description, update) {
        try {
            await update();
        }
        catch (e) {
            logger_1.logger.error("SessionGetProducts::updateStore", description, "failed, continuing with the data we have", types_2.CentralError.parse(e).message);
        }
    }
    get description() {
        return [...this.offlineBehaviours.map(b => b.description), ...(this.onlineBehaviours.map(b => b.description))].join(",");
    }
    getMaxProgress(sessionData) {
        let result = this.offlineBehaviours.length;
        if (sessionData.loggedIn) {
            result += this.onlineBehaviours.length;
        }
        return result + 1;
    }
    mergeProductCollectionAndReportProgress(products, licenseFiles, tempProducts, tempLicenseFiles, progress, isAuthoritativeNameSource, authoritativeDeviceNameKeys) {
        products.length && SessionGetProducts.mergeProducts(tempProducts, products);
        licenseFiles.length && SessionGetProducts.mergeLicenseFiles(licenseFiles, tempLicenseFiles, isAuthoritativeNameSource, authoritativeDeviceNameKeys);
        this.onProgress.notify({
            title: "",
            progress: progress,
            description: "",
            status: types_1.eProgressStatus.running
        });
    }
    static mergeLicenseFiles(licenseFiles, tempLicenseFiles, isAuthoritativeNameSource, authoritativeDeviceNameKeys) {
        for (let licenseFile of licenseFiles) {
            let deviceNameKey = `${licenseFile.deviceID}|${licenseFile.userGuid}`;
            let licenseFileToMerge = tempLicenseFiles.find(lf => lf.deviceID === licenseFile.deviceID &&
                lf.userGuid === licenseFile.userGuid);
            if (!licenseFileToMerge) {
                tempLicenseFiles.push(licenseFile);
                if (isAuthoritativeNameSource && licenseFile.deviceName) {
                    authoritativeDeviceNameKeys.add(deviceNameKey);
                }
                continue;
            }
            let uniqueProductCollection = new uniqueProductCollection_1.UniqueProductCollection();
            SessionGetProducts.mergeProducts(uniqueProductCollection, [...licenseFile.products, ...licenseFileToMerge.products]);
            if (isAuthoritativeNameSource) {
                if (licenseFile.deviceName) {
                    licenseFileToMerge.deviceName = licenseFile.deviceName;
                    authoritativeDeviceNameKeys.add(deviceNameKey);
                }
            }
            else if (!authoritativeDeviceNameKeys.has(deviceNameKey)) {
                licenseFileToMerge.deviceName = licenseFile.deviceName || licenseFileToMerge.deviceName;
            }
            licenseFileToMerge.deviceType = licenseFile.deviceType;
            licenseFileToMerge.products = uniqueProductCollection.getAll().filter(p => p.availability !== types_3.eAvailability.internal);
        }
    }
    static mergeProducts(collection, products) {
        for (let product of products) {
            collection.getOrCreate(product.name, product.majorVersion).merge(product);
        }
    }
    handleMisreportedProductsAndUpdates(mergedProducts) {
        let result = mergedProducts.filter(p => p.availability !== types_3.eAvailability.internal);
        let internals = mergedProducts.filter(p => p.availability === types_3.eAvailability.internal);
        let infrastructureProduct = [];
        let pluginsPerMajorVersionMap = new Map;
        for (let internalProduct of internals) {
            let guids = [...internalProduct.getGuids().filter(guid => guid !== common_3.INSTL_NO_VALUE && guid !== common_2.ARTIST_GUID)];
            let merged = false;
            if (guids.length === 1) {
                let targetGuid = guids[0];
                if (targetGuid !== common_3.INSTL_NO_VALUE) {
                    let sources = result.filter(p => SessionGetProducts.isSameProduct(p, internalProduct.repositoryKey, targetGuid) &&
                        !(0, utils_2.preventSpecialProductsInstallation)(p.isVmRequired, p.isAioRequired, p.isAioAllowed, p.isVenueAllowed));
                    for (let source of sources) {
                        source.merge(internalProduct);
                        merged = true;
                    }
                }
            }
            if (!internalProduct.isSampleLibrary && (merged || !internalProduct.isInstalled || !internalProduct.serverVersion.binaryVersion)) {
                continue;
            }
            let updateFromVersion = this.getUpdateFromVersion(internalProduct);
            if (!!updateFromVersion) {
                (0, common_4.addOnlineInstallSource)(internalProduct);
                infrastructureProduct.push(internalProduct);
            }
            else if (internalProduct.isApplication || internalProduct.isSampleLibrary) {
                infrastructureProduct.push(internalProduct);
            }
            else if (!internalProduct.isInfra && !pluginsPerMajorVersionMap.get(internalProduct.majorVersion)) {
                infrastructureProduct.push(internalProduct);
                pluginsPerMajorVersionMap.set(internalProduct.majorVersion, true);
            }
        }
        if (infrastructureProduct.length > 0) {
            result.push(...infrastructureProduct);
        }
        return result;
    }
    static isSameProduct(product, repositoryKey, targetGuid) {
        try {
            if (product.repositoryKey !== repositoryKey || !targetGuid || !product.hasGuid(targetGuid)) {
                return false;
            }
            let guids = product.getGuids().filter(g => g !== common_2.ARTIST_GUID) || [];
            return guids.length === 1;
        }
        catch (e) {
            logger_1.logger.warn("SessionGetProducts::isSameProduct failed for", product.name, repositoryKey, targetGuid, types_2.CentralError.parse(e));
            return false;
        }
    }
    async logUpdates(sessionData, products) {
        if (!sessionData.loggedIn || products.length === 0) {
            return;
        }
        try {
            let binary = [];
            let licenses = [];
            for (let p of products) {
                if (!p.isBundle && p.isInstalled && p.serverVersion.binaryVersion) {
                    let updateFromVersion = this.getUpdateFromVersion(p);
                    if (updateFromVersion) {
                        binary.push({
                            name: p.name, from: (0, common_1.versionToString)(updateFromVersion),
                            to: (0, common_1.versionToString)(p.serverVersion.binaryVersion)
                        });
                    }
                }
                else if (p.isBundle && p.isLicensed && p.serverVersion.licenseVersion) {
                    let from = p.licenses.find(l => (0, common_1.compareVersions)(l.licensedVersion, p.serverVersion.licenseVersion) < 0);
                    if (from) {
                        licenses.push({
                            name: p.name, from: (0, common_1.versionToString)(from.licensedVersion),
                            to: (0, common_1.versionToString)(p.serverVersion.licenseVersion)
                        });
                    }
                }
            }
            if (binary.length === 0 && licenses.length === 0) {
                return;
            }
            await osService_1.osService.writeJson(osService_1.osService.concatPath(osService_1.osService.dumpPath, "Updates-Summary.json"), {
                binary,
                licenses
            });
        }
        catch (e) {
            logger_1.logger.warn("SessionGetProducts::logUpdate failed to write update log file", types_2.CentralError.parse(e));
        }
    }
    getUpdateFromVersion(product) {
        if (!product.serverVersion.binaryVersion) {
            return null;
        }
        return product.installations.find(i => (0, common_1.compareVersions)(i.installedVersion, product.serverVersion.binaryVersion) < 0)?.installedVersion || null;
    }
    updateOnlineVersions(mergedProducts) {
        let maxLegacyProducts = Math.max(...centralSettings_1.centralSettings.legacyProducts.map(lp => lp.repositoryKey), centralSettings_1.centralSettings.centralOneRepository);
        let missingRepositoryKeys = (0, lodash_1.uniq)(mergedProducts.map(mp => mp.repositoryKey))
            .filter(rk => rk > maxLegacyProducts && !centralSettings_1.centralSettings.onlineProducts.some(op => op.repositoryKey === rk))
            .sort();
        if (missingRepositoryKeys.length === 0 || centralSettings_1.centralSettings.onlineProducts.length === 0) {
            return;
        }
        let prev = centralSettings_1.centralSettings.onlineProducts.at(-1);
        let next = (0, lodash_1.cloneDeep)(prev);
        next = { ...next, [types_4.eOSType.windows]: { ...next[types_4.eOSType.windows], compatibleWithVenue: false, compatibleWithAio: false } };
        centralSettings_1.centralSettings.overrideRepositoryInformation(userSettings_1.userSettings, missingRepositoryKeys.map(mrk => {
            return { ...(0, lodash_1.cloneDeep)(next), repositoryKey: mrk };
        }));
    }
}
exports.SessionGetProducts = SessionGetProducts;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("SessionGetProducts::getProducts")
], SessionGetProducts.prototype, "getProducts", null);
__decorate([
    (0, decorators_1.logElapsedTime)("SessionGetProducts::handleMisreportedProductsAndUpdates")
], SessionGetProducts.prototype, "handleMisreportedProductsAndUpdates", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("SessionGetProducts::logUpdates")
], SessionGetProducts.prototype, "logUpdates", null);
