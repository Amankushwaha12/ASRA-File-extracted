"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SESSION_APPLICATION_EXCEPTION = exports.SESSION_INVALID_EXCEPTION = exports.INSTALL_FROM_CONFIG_THROTTLE_MS = exports.shouldClearDawCacheAfterLicenseProcess = exports.areInstallDigestedProductsSBS = exports.getSubscriptionProductsFromCollection = exports.ANOTHER_PROCESS_IS_ALREADY_RUNNING = exports.licenseFileToDevice = exports.stringToDeviceType = exports.MIN_DEVICE_NAME_LENGTH = exports.MAX_DEVICE_NAME_LENGTH = exports.DUMMY_DEVICE = exports.CLOUD_DEVICE = exports.EMPTY_SESSION_DATA = void 0;
const types_1 = require("../services/devices/types");
const translation_1 = require("../services/translation/translation");
const types_2 = require("../services/configuration/central/types");
exports.EMPTY_SESSION_DATA = {
    userGuid: "",
    loggedIn: false,
    username: "",
    timeToken: ""
};
exports.CLOUD_DEVICE = {
    id: "00000000",
    name: "Not activated",
    path: "",
    type: types_1.eDeviceType.cloud,
    licenseLocation: "",
    status: types_1.eDeviceStatus.normal
};
exports.DUMMY_DEVICE = {
    id: "",
    name: "Dummy Device",
    path: "",
    type: types_1.eDeviceType.computer,
    licenseLocation: "",
    status: types_1.eDeviceStatus.normal
};
exports.MAX_DEVICE_NAME_LENGTH = 18;
exports.MIN_DEVICE_NAME_LENGTH = 3;
function stringToDeviceType(str) {
    let lower = str.toLocaleLowerCase();
    if (lower === "comp") {
        return types_1.eDeviceType.computer;
    }
    else if (lower === "key") {
        return types_1.eDeviceType.external;
    }
    else if (lower === "cloud") {
        return types_1.eDeviceType.cloud;
    }
    else {
        return types_1.eDeviceType.unknown;
    }
}
exports.stringToDeviceType = stringToDeviceType;
function licenseFileToDevice(licenseFile) {
    return {
        id: licenseFile.deviceID,
        name: licenseFile.deviceName,
        type: licenseFile.deviceType,
        status: types_1.eDeviceStatus.normal,
        path: "",
        licenseLocation: ""
    };
}
exports.licenseFileToDevice = licenseFileToDevice;
exports.ANOTHER_PROCESS_IS_ALREADY_RUNNING = {
    success: false,
    duration: 0,
    get title() {
        return translation_1.translation.GENERAL_PROCESS_ERROR__A_PREVIOUS_PROCESS_IS_ALREADY_RUNNING__TITLE;
    },
    get description() {
        return translation_1.translation.GENERAL_PROCESS_ERROR__PLEASE_TRY_AGAIN_LATER__MESSAGE;
    }
};
function getSubscriptionProductsFromCollection(collection) {
    return collection.filter(p => [types_2.eSubscriptionTier.full, types_2.eSubscriptionTier.partial].includes(p.sbsTierType) && !p.isApplication);
}
exports.getSubscriptionProductsFromCollection = getSubscriptionProductsFromCollection;
function areInstallDigestedProductsSBS(installDigestedProducts) {
    return installDigestedProducts.products.some(p => [types_2.eSubscriptionTier.full, types_2.eSubscriptionTier.partial].includes(p.sbsTierType)) ||
        installDigestedProducts.licenses.some(l => [types_2.eSubscriptionTier.full, types_2.eSubscriptionTier.partial].includes(l.product.sbsTierType));
}
exports.areInstallDigestedProductsSBS = areInstallDigestedProductsSBS;
function shouldClearDawCacheAfterLicenseProcess(products, licenses) {
    const installedProducts = products.filter(product => product.isInstalled);
    return licenses.some(license => {
        let keyProduct = license.product;
        let bundleGuids = keyProduct.isBundle ? keyProduct.getGuids() : [];
        let bundleMembers = installedProducts.filter(product => !product.isBundle && bundleGuids.some(guid => product.hasGuid(guid)));
        let keyProducts = [keyProduct, ...bundleMembers];
        let productIDs = new Set(keyProducts.map(kp => kp.keys.productID).filter(productID => productID !== undefined));
        let similarProducts = installedProducts.filter(product => product.keys.productID !== undefined && productIDs.has(product.keys.productID));
        let installedKeyProducts = keyProducts.filter(product => product.isInstalled);
        let installedRepositoryKeys = new Set([...installedKeyProducts, ...similarProducts].map(product => product.repositoryKey));
        return installedRepositoryKeys.size >= 2;
    });
}
exports.shouldClearDawCacheAfterLicenseProcess = shouldClearDawCacheAfterLicenseProcess;
exports.INSTALL_FROM_CONFIG_THROTTLE_MS = 1000;
exports.SESSION_INVALID_EXCEPTION = "CentralSessionValidationException";
exports.SESSION_APPLICATION_EXCEPTION = "CentralApplicationException";
