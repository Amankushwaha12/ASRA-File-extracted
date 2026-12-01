"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLatestWarrantyDate = exports.relatedProductTODummyProduct = exports.getButtonGroupType = exports.legacyOptionsToSelectedTypes = exports.isRelatedProductSelectedByTypes = exports.isRelatedProductSelectedByOptions = exports.isSeparatedRelatedProduct = exports.VENUE_PREREQUISITE_GUID = exports.VENUE_GUIDS = exports.CoexistFixerProduct = exports.UpdateProducts = exports.RepairProduct = exports.ARTIST_GUID = exports.CENTRAL_INSTALLER_GUIDS = exports.UNINSTALL_GUIDS = exports.NEVER_EXPIRED_DATE = void 0;
const types_1 = require("./types");
const types_2 = require("../services/configuration/user/types");
const product_1 = require("./product");
const types_3 = require("../services/version/types");
const baseDummyProduct_1 = require("./baseDummyProduct");
const utils_1 = require("../services/utils");
const session_1 = require("../session/session");
exports.NEVER_EXPIRED_DATE = new Date(10000, 0, 0);
exports.UNINSTALL_GUIDS = {
    plugins: "dae7bc2a-a257-440f-8ca7-f5ce1d999329",
    applications: "3b717287-aa1e-48f8-833f-ce3261c53f01"
};
exports.CENTRAL_INSTALLER_GUIDS = {
    mac: "Waves_Central_Mac_IID",
    windows: "Waves_Central_Win_IID",
    neutral: "Waves_Central_IID"
};
exports.ARTIST_GUID = "611c341d-39b7-43f1-a44d-5310bb283eeb";
exports.RepairProduct = new baseDummyProduct_1.BaseDummyProduct("__REPAIR_INSTALLED_ITEMS__");
exports.UpdateProducts = new baseDummyProduct_1.BaseDummyProduct("__UPDATE_INSTALLED_ITEMS__");
exports.CoexistFixerProduct = new baseDummyProduct_1.BaseDummyProduct("RUN_COEXISTENCE_FIXER_IID");
exports.VENUE_GUIDS = ["643493c0-3905-47ca-98f5-effb02f99765", "721eb90f-aca2-41bd-8f20-2da6efa31ac2"];
exports.VENUE_PREREQUISITE_GUID = "Venue_Offline_Requirement_IID";
function isSeparatedRelatedProduct(relatedProduct) {
    return relatedProduct.installInfo.isSeparated ?? (relatedProduct.installInfo.type !== types_2.eSampleLibraryOptions.both);
}
exports.isSeparatedRelatedProduct = isSeparatedRelatedProduct;
function isRelatedProductSelectedByOptions(relatedProduct, selectedSampleOptions) {
    if (selectedSampleOptions === types_2.eSampleLibraryOptions.none) {
        return false;
    }
    return !isSeparatedRelatedProduct(relatedProduct) || (relatedProduct.installInfo.type & selectedSampleOptions) > 0;
}
exports.isRelatedProductSelectedByOptions = isRelatedProductSelectedByOptions;
function isRelatedProductSelectedByTypes(relatedProduct, selectedTypes, allRelatedProducts) {
    if (selectedTypes.size === 0) {
        return false;
    }
    if (!isSeparatedRelatedProduct(relatedProduct) && allRelatedProducts.some(rp => isSeparatedRelatedProduct(rp))) {
        return true;
    }
    return selectedTypes.has(relatedProduct.installInfo.type);
}
exports.isRelatedProductSelectedByTypes = isRelatedProductSelectedByTypes;
function legacyOptionsToSelectedTypes(relatedProducts, options) {
    let result = new Set();
    if (options === types_2.eSampleLibraryOptions.none) {
        return result;
    }
    for (let rp of relatedProducts) {
        let type = rp.installInfo.type;
        if (options === types_2.eSampleLibraryOptions.both || type === options || type === types_2.eSampleLibraryOptions.both) {
            result.add(type);
        }
    }
    return result;
}
exports.legacyOptionsToSelectedTypes = legacyOptionsToSelectedTypes;
function getButtonGroupType(relatedProducts) {
    let separatedProducts = relatedProducts.filter(rp => isSeparatedRelatedProduct(rp));
    let voters = separatedProducts.length > 0 ? separatedProducts : relatedProducts;
    let definedTypes = voters.map(rp => rp.installInfo.buttonGroupType).filter(type => !!type);
    if (definedTypes.length === 0) {
        return types_1.eButtonGroupType.unset;
    }
    return definedTypes.length === voters.length && definedTypes.every(type => type === types_1.eButtonGroupType.press)
        ? types_1.eButtonGroupType.press
        : types_1.eButtonGroupType.option;
}
exports.getButtonGroupType = getButtonGroupType;
function relatedProductTODummyProduct(parentProduct, relatedProduct) {
    let result = new product_1.Product(relatedProduct.relatedProductName, parentProduct.majorVersion);
    result.repositoryKey = parentProduct.repositoryKey;
    result.keys.productID = relatedProduct.relatedProductID;
    result.keys.typeLessProductID = relatedProduct.typeLessProductID;
    result.imageFileName = relatedProduct.imageFileName;
    result.serverVersion.versionID = relatedProduct.relatedVersionID;
    result.availability = types_1.eAvailability.auxiliary;
    result.isSampleLibrary = true;
    let mainProduct = session_1.session.getProductCollection().find(p => p.keys.productID == relatedProduct.installInfo.parentProductID && p.majorVersion == parentProduct.majorVersion);
    if (mainProduct) {
        result.isAioAllowed = mainProduct.isAioAllowed;
        result.isVenueAllowed = mainProduct.isVenueAllowed;
        result.isAioRequired = mainProduct.isAioRequired;
        result.isVmRequired = mainProduct.isVmRequired;
    }
    let parentVersion = parentProduct.serverVersion.licenseVersion;
    if (!parentVersion) {
        parentVersion = new types_3.Version(parentProduct.majorVersion, 0, 0, 0);
    }
    result.serverVersion.licenseVersion = new types_3.Version(parentVersion.major, parentVersion.minor, parentVersion.fix, parentVersion.revision);
    result.updateInstallInfo(relatedProduct.installInfo);
    result.addGuids(relatedProduct.relatedProductGuids);
    return result;
}
exports.relatedProductTODummyProduct = relatedProductTODummyProduct;
function getLatestWarrantyDate(licenses) {
    let underWarranty = licenses.filter(l => l.warrantyEndDate);
    return (underWarranty.length > 0)
        ? underWarranty.reduce((a, b) => ((0, utils_1.compareDates)(a.warrantyEndDate, b.warrantyEndDate) < 0) ? a : b).warrantyEndDate
        : null;
}
exports.getLatestWarrantyDate = getLatestWarrantyDate;
