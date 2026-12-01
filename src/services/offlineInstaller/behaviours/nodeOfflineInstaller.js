"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeOfflineInstaller = void 0;
const lodash_1 = require("lodash");
const types_1 = require("../types");
const promiseFactory_1 = require("../../async/promiseFactory");
const osService_1 = require("../../os/osService");
const utils_1 = require("../../utils");
const logger_1 = require("../../log/logger");
const eventHandler_1 = require("../../async/eventHandler");
const types_2 = require("../../types");
const translation_1 = require("../../translation/translation");
const centralSettings_1 = require("../../configuration/central/centralSettings");
const common_1 = require("../common");
const types_3 = require("../../instl/types");
const types_4 = require("../../configuration/user/types");
const types_5 = require("../../configuration/central/types");
const utils_2 = require("../../../areas/utils");
class NodeOfflineInstaller {
    constructor() {
        this.onConnectedDevicesScanned = new eventHandler_1.EventHandler();
    }
    async scan(path, device, rearrangeRelatedProducts) {
        let patterns;
        if (path.endsWith(common_1.INSTALLER_METADATA_FILE_EXTENSION)) {
            patterns = [path];
        }
        else {
            patterns = [
                osService_1.osService.concatPath(path, "*", common_1.INSTALLER_METADATA_FILE_NAME),
                osService_1.osService.concatPath(path, common_1.INSTALLER_METADATA_FILE_NAME),
                osService_1.osService.concatPath(path, "Waves", common_1.LEGACY_INSTALLER_BINARIES_FOLDER, common_1.LEGACY_METADATA_FILE_NAME),
                osService_1.osService.concatPath(path, common_1.LEGACY_INSTALLER_BINARIES_FOLDER, common_1.LEGACY_METADATA_FILE_NAME),
                osService_1.osService.concatPath(path, common_1.LEGACY_METADATA_FILE_NAME)
            ];
        }
        let files = await osService_1.osService.search(...patterns);
        return this.scanPossibleInstallers(files, device, rearrangeRelatedProducts);
    }
    async saveInstallerInfoToPath(path, offlineInstaller) {
        let result = false;
        try {
            await osService_1.osService.writeJson(osService_1.osService.concatPath(path, common_1.INSTALLER_METADATA_FILE_NAME), (0, lodash_1.omit)({ ...offlineInstaller, metadata: (0, lodash_1.omit)(offlineInstaller.metadata, ["isOnline"]) }, ["folder", "device", "isOnline"]));
            result = true;
        }
        catch (e) {
            logger_1.logger.error("NodeOfflineInstaller::saveInstallerInfoToPath failed", types_2.CentralError.parse(e));
        }
        return result;
    }
    static async loadLegacyInstallerInfo(path, device) {
        let sourceFolder = osService_1.osService.extractDirectory(path);
        let metadata = new SimpleLegacyInstallerMetadata();
        let result = {
            macProducts: [],
            winProducts: [],
            folder: sourceFolder,
            device: { ...device, path: sourceFolder },
            metadata: metadata
        };
        try {
            let products = await osService_1.osService.readJson(path);
            if (products) {
                for (let product of products) {
                    NodeOfflineInstaller.fixOfflineInstallerItemInfo(product);
                    let mappedProduct = {
                        name: product.productName,
                        version: product.version,
                        repositoryKey: product.version,
                        guids: product.guids,
                        versionID: product.versionId,
                        productID: product.productId,
                        typeLessProductID: product.typelessProductId || 0,
                        imageFileName: product.imageFilename,
                        isBundle: product.isBundle,
                        sbsTierType: types_5.eSubscriptionTier.none,
                        isApplication: false,
                        isSGApplication: false,
                        isSGDriver: false,
                        created: product.formattedCreationDate,
                        installInfo: {
                            shortName: "", parentProductID: 0, type: types_4.eSampleLibraryOptions.none, size: 0
                        },
                        relatedProducts: [],
                        isRosettaRequired: true,
                        isVmRequired: false,
                        isAioRequired: false,
                        isAioAllowed: false,
                        isVenueAllowed: false
                    };
                    if (product.targetPlatform === types_1.TARGET_PLATFORM_MAC) {
                        result.macProducts.push(mappedProduct);
                    }
                    else {
                        result.winProducts.push(mappedProduct);
                    }
                }
            }
            let possibleLocations = osService_1.osService.concatPath(sourceFolder, "*", "instl", "minimum-requirements.json");
            try {
                let files = await osService_1.osService.search(possibleLocations);
                if (files.length) {
                    let fileContent = await osService_1.osService.readFile(files[0]);
                    let minRequirements = (0, utils_1.tryParse)(fileContent);
                    if (minRequirements) {
                        metadata.winVersion = minRequirements.Windows;
                        metadata.macVersion = minRequirements.MacOS;
                    }
                }
            }
            catch {
                logger_1.logger.verbose("NodeOfflineInstaller::readMinimumRequirements failed reading minimum-requirements.json");
            }
            try {
                metadata.installEngineType = osService_1.osService.existsSync(osService_1.osService.concatPath(sourceFolder, "V9")) ? types_3.eInstallEngineType.legacyV9
                    : types_3.eInstallEngineType.legacyV10;
            }
            catch {
                logger_1.logger.verbose("nodeOfflineInstaller::readMinimumRequirements checking LegacyMode");
            }
            NodeOfflineInstaller.rebuildProductsTree(result);
        }
        catch {
            logger_1.logger.info("Invalid or corrupted offline installer", path);
        }
        return result;
    }
    static fixOfflineInstallerItemInfo(item) {
        if (item.guids.constructor.name === "String" && item.guids.length > 2) {
            item.guids = item.guids.replace(/,{3}/g, ",").split(",");
        }
        item.guids = (0, lodash_1.uniqBy)(item.guids, s => s.toLocaleLowerCase());
    }
    static async loadInstallerInfo(path, device, rearrangeRelatedProducts) {
        if (path.endsWith(common_1.LEGACY_METADATA_FILE_NAME)) {
            return NodeOfflineInstaller.loadLegacyInstallerInfo(path, device);
        }
        try {
            let sourceFolder = osService_1.osService.extractDirectory(path);
            let installerInfo = await NodeOfflineInstaller.readInstallerInfo(path);
            let result = {
                ...installerInfo,
                device: { ...device, path: sourceFolder },
                folder: sourceFolder
            };
            if (rearrangeRelatedProducts) {
                NodeOfflineInstaller.rebuildProductsTree(result);
            }
            return result;
        }
        catch (e) {
            logger_1.logger.error("NodeOfflineInstaller::loadInstallerInfo failed parsing installer info", path, types_2.CentralError.parse(e));
            return null;
        }
    }
    static rebuildProductsTree(offlineInstaller) {
        for (let products of [offlineInstaller.macProducts, offlineInstaller.winProducts]) {
            let relatedProductsIDs = new Set();
            let relatedProductsIDsToDrop = new Set();
            for (let product of products) {
                if (product.relatedProducts.length === 0) {
                    continue;
                }
                for (let j = product.relatedProducts.length - 1; j >= 0; --j) {
                    let relatedProduct = product.relatedProducts[j];
                    let p = products.find(p => p.versionID === relatedProduct.relatedVersionID);
                    if (p) {
                        relatedProductsIDs.add(relatedProduct.relatedVersionID);
                        if ((0, utils_2.preventSpecialProductsInstallation)(p.isVmRequired, p.isAioRequired, p.isAioAllowed, p.isVenueAllowed)) {
                            relatedProductsIDsToDrop.add(relatedProduct.relatedVersionID);
                        }
                        else {
                            product.relatedProducts[j] = {
                                ...relatedProduct, relatedProductGuids: (0, lodash_1.castArray)(p.guids)
                            };
                        }
                    }
                    else {
                        product.relatedProducts.splice(j, 1);
                    }
                }
            }
            for (let i = products.length - 1; i >= 0; --i) {
                if (relatedProductsIDs.has(products[i].versionID)) {
                    products.splice(i, 1);
                }
                else {
                    let relatedProductsToDrop = products[i].relatedProducts.filter(rp => relatedProductsIDsToDrop.has(rp.relatedVersionID));
                    for (let j = relatedProductsToDrop.length - 1; j >= 0; --j) {
                        products[i].relatedProducts.splice(products[i].relatedProducts.findIndex(rpToDrop => rpToDrop.relatedVersionID == relatedProductsToDrop[j].relatedVersionID), 1);
                    }
                }
            }
        }
    }
    async scanPossibleInstallers(possibleLocations, device, rearrangeRelatedProducts) {
        let result = [];
        let promises = possibleLocations.map(possibleLocation => NodeOfflineInstaller.loadInstallerInfo(possibleLocation, device, rearrangeRelatedProducts)
            .then(offlineInstaller => {
            if (offlineInstaller) {
                result.push(offlineInstaller);
            }
        }));
        try {
            await (0, promiseFactory_1.whenAll)(promises);
        }
        catch (e) {
            logger_1.logger.error("NodeOfflineInstaller::scanPossibleInstallers failed", types_2.CentralError.parse(e));
        }
        return result;
    }
    static async readInstallerInfo(path) {
        let result = await osService_1.osService.readJson(path);
        if (!result.metadata.version) {
            for (let key of ["macProducts", "winProducts"]) {
                let updated = result[key].map(p => NodeOfflineInstaller.fixRelatedProducts(p));
                result[key].splice(0, updated.length, ...updated);
            }
            result = { ...result, metadata: { ...result.metadata, version: 1 } };
        }
        result = {
            ...result, metadata: { ...result.metadata, installEngineType: result.metadata.installEngineType || types_3.eInstallEngineType.latest }
        };
        return result;
    }
    static fixRelatedProducts(product) {
        if (!product.relatedProducts.length) {
            return product;
        }
        let relatedProducts = product.relatedProducts.map(rp => {
            let type = types_4.eSampleLibraryOptions.both;
            let shortName = rp.relationMetadata?.shortName ?? rp.relatedProductName;
            shortName = /[^ ]+/.exec(shortName)?.[0] ?? shortName;
            if (rp.relationMetadata?.shortName) {
                if (/^HD/i.test(rp.relationMetadata?.shortName)) {
                    type = types_4.eSampleLibraryOptions.hd;
                }
                else if (/^SD/i.test(rp.relationMetadata?.shortName)) {
                    type = types_4.eSampleLibraryOptions.sd;
                }
            }
            return {
                ...rp,
                installInfo: {
                    size: rp.installInfo.size,
                    type: type,
                    shortName: shortName,
                    parentProductID: product.productID
                }
            };
        });
        return { ...product, relatedProducts: relatedProducts };
    }
}
exports.NodeOfflineInstaller = NodeOfflineInstaller;
class SimpleLegacyInstallerMetadata {
    constructor() {
        this.autoStart = false;
        this.centralVersion = "";
        this.created = (0, utils_1.dateFormat)(new Date(), centralSettings_1.centralSettings.dateOnlyFormat);
        this.installEngineType = types_3.eInstallEngineType.legacyV10;
        this.isOnline = false;
        this.macVersion = "";
        this.title = translation_1.translation.PRODUCTS__LEGACY_OFFLINE_INSTALLER_TITLE;
        this.winVersion = "";
        this.version = 0;
    }
}
