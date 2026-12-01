"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addRelatedProductToUniqueCollection = exports.duplicateSessionProductsData = exports.shouldPerformRescan = exports.addOnlineInstallSource = exports.mapRelatedProduct = exports.mapProductRelations = void 0;
const lodash_1 = require("lodash");
const types_1 = require("../../../products/types");
const types_2 = require("../../../services/configuration/user/types");
const common_1 = require("../../common");
const types_3 = require("../../types");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
const types_4 = require("../../../services/version/types");
const relatedProductsStore_1 = require("../../../products/stores/relatedProductsStore");
function mapProductRelations(mainProduct, serviceProductRelations) {
    let result = [];
    if (!serviceProductRelations || serviceProductRelations.length === 0) {
        return result;
    }
    for (let rp of serviceProductRelations) {
        let relatedProduct = relatedProductsStore_1.relatedProductStore.locateByProductId(rp.ProductID);
        if (!relatedProduct) {
            continue;
        }
        if (relatedProduct.availableSinceMajorVersion != null && mainProduct.majorVersion < relatedProduct.availableSinceMajorVersion) {
            continue;
        }
        if (result.some(added => added.relatedProductID === relatedProduct.relatedProductID) ||
            mainProduct.relatedProducts.some(existing => existing.relatedProductID === relatedProduct.relatedProductID)) {
            continue;
        }
        result.push(relatedProduct);
    }
    return result;
}
exports.mapProductRelations = mapProductRelations;
function mapRelatedProduct(rp) {
    let installData = rp.InstallData;
    let installInfo = {
        shortName: rp.ShortName,
        size: rp.Size,
        parentProductID: rp.ParentProductID,
        type: rp.RPTypeID,
        indexInstallSource: installData.IndexInstallSource,
        isSeparated: rp.IsSeparated ?? (rp.RPTypeID !== types_2.eSampleLibraryOptions.both),
        buttonGroupType: rp.ButtonGroupTypeID ?? types_1.eButtonGroupType.unset
    };
    return {
        relatedProductID: rp.ProductID,
        relatedVersionID: (0, lodash_1.isString)(rp.VersionID) ? Number.parseInt(rp.VersionID) : rp.VersionID,
        typeLessProductID: rp.TypeLessProductID,
        imageFileName: rp.ImageFileName,
        relatedProductName: rp.ProductName,
        relatedProductGuids: [rp.Guid],
        availableSinceMajorVersion: rp.AvailableSinceMajorVersion ?? undefined,
        installInfo: installInfo,
        relationMetadata: {
            shortName: installInfo.shortName
        }
    };
}
exports.mapRelatedProduct = mapRelatedProduct;
function addOnlineInstallSource(product) {
    if (centralSettings_1.centralSettings.unsupportedRepositories.has(product.repositoryKey)) {
        return;
    }
    product.installationSources.push(common_1.CLOUD_DEVICE);
}
exports.addOnlineInstallSource = addOnlineInstallSource;
function shouldPerformRescan(requestTypeFlags, flag) {
    return requestTypeFlags === types_3.eGetProductsTypes.full ||
        ((requestTypeFlags & flag) !== 0);
}
exports.shouldPerformRescan = shouldPerformRescan;
function duplicateSessionProductsData(source) {
    return (0, lodash_1.cloneDeep)(source);
}
exports.duplicateSessionProductsData = duplicateSessionProductsData;
function addRelatedProductToUniqueCollection(relateProduct, mainProduct, collection) {
    let relatedProductData = collection.getOrCreate(relateProduct.relatedProductName, mainProduct.repositoryKey);
    relatedProductData.addGuids(relateProduct.relatedProductGuids);
    relatedProductData.isSampleLibrary = true;
    relatedProductData.availability = types_1.eAvailability.auxiliary;
    relatedProductData.keys.productID = relateProduct.relatedProductID;
    relatedProductData.keys.typeLessProductID = relateProduct.typeLessProductID;
    relatedProductData.serverVersion.versionID = relateProduct.relatedVersionID;
    relatedProductData.imageFileName = "logo";
    let parentVersion = mainProduct.serverVersion.licenseVersion;
    if (!parentVersion) {
        parentVersion = new types_4.Version(mainProduct.majorVersion, 0, 0, 0);
    }
    relatedProductData.serverVersion.licenseVersion = new types_4.Version(parentVersion.major, parentVersion.minor, parentVersion.fix, parentVersion.revision);
    relatedProductData.installInfo = relateProduct.installInfo;
}
exports.addRelatedProductToUniqueCollection = addRelatedProductToUniqueCollection;
