"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.isSampleLibraryEnabled = exports.createPreventInstallationNoticeText = exports.preventSpecialProductsInstallation = exports.renderPreventInstallationNotice = exports.hideVersionNumber = void 0;
const React = __importStar(require("react"));
const types_1 = require("../services/configuration/central/types");
const utils_1 = require("../services/utils");
const centralSettings_1 = require("../services/configuration/central/centralSettings");
const translation_1 = require("../services/translation/translation");
const common_1 = require("./shared/drawer/common");
const userSettings_1 = require("../services/configuration/user/userSettings");
const types_2 = require("./products/types");
const osService_1 = require("../services/os/osService");
const textNotice_1 = __importDefault(require("./shared/drawer/notice/textNotice"));
function hideVersionNumber(isSbs, tierType, versionMajor) {
    return (0, utils_1.trueOrUndefined)(isSbs) && [types_1.eSubscriptionTier.partial, types_1.eSubscriptionTier.full].includes(tierType ?? types_1.eSubscriptionTier.none) && versionMajor === centralSettings_1.centralSettings.maxReleasedVersion;
}
exports.hideVersionNumber = hideVersionNumber;
function renderPreventInstallationNotice(selectedRequiresVmProducts, selectedRequiresAioProducts, hasAllowedAioProductsOnly, hasAllowedVenueProductsOnly, installationType) {
    if (![types_2.eSoftwareInstallOptions.createInstaller, types_2.eSoftwareInstallOptions.installRemotely].includes(installationType)) {
        let noticeText = createPreventInstallationNoticeText(selectedRequiresVmProducts, selectedRequiresAioProducts, hasAllowedAioProductsOnly, hasAllowedVenueProductsOnly);
        if (noticeText) {
            return React.createElement(textNotice_1.default, { caption: translation_1.translation.VALIDATION__PRODUCT_SPECIAL_REQUIREMENTS_TITLE, key: "cloudVmRequired", type: common_1.eNoticeType.attention, text: noticeText });
        }
    }
    return null;
}
exports.renderPreventInstallationNotice = renderPreventInstallationNotice;
function preventSpecialProductsInstallation(hasRequiresVmProducts, hasRequiresAioProducts, hasAllowedAioProductsOnly, hasAllowedVenueProductsOnly) {
    let isAWSCloud = osService_1.osService.metadata.isAWSCloud;
    let isGCPCloud = osService_1.osService.metadata.isGCPCloud;
    let isAIO = osService_1.osService.metadata.isAIO;
    let isVenue = osService_1.osService.metadata.isVenue;
    if (!hasAllowedAioProductsOnly && isAIO)
        return isAIO;
    if (!hasAllowedVenueProductsOnly && isVenue)
        return isVenue;
    return (!userSettings_1.userSettings.advancedMode.allowVmRequiredProductsInstallation && !isAWSCloud && !isGCPCloud && hasRequiresVmProducts) ||
        (!userSettings_1.userSettings.advancedMode.allowAioRequiredProductsInstallation && !isAIO && hasRequiresAioProducts);
}
exports.preventSpecialProductsInstallation = preventSpecialProductsInstallation;
function createPreventInstallationNoticeText(selectedRequiresVmProducts, selectedRequiresAioProducts, hasAllowedAioProductsOnly, hasAllowedVenueProductsOnly) {
    let isAIO = osService_1.osService.metadata.isAIO;
    let isVenue = osService_1.osService.metadata.isVenue;
    if (preventSpecialProductsInstallation(selectedRequiresVmProducts.some(p => p), selectedRequiresAioProducts.some(p => p), hasAllowedAioProductsOnly, hasAllowedVenueProductsOnly)) {
        if (isAIO)
            return (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__DRAWER__PRODUCT_RESTRICT_INSTALLATION, translation_1.translation.PRODUCTS__REQUIRED_ENVIRONMENT__AIO);
        if (isVenue)
            return (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__DRAWER__PRODUCT_RESTRICT_INSTALLATION, translation_1.translation.PRODUCTS__REQUIRED_ENVIRONMENT__VENUE);
        return (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__DRAWER__PRODUCT_REQUIREMENTS_FOR_INSTALLATION, (selectedRequiresVmProducts[0] ?? selectedRequiresAioProducts[0]).name, selectedRequiresVmProducts[0] ? translation_1.translation.PRODUCTS__REQUIRED_ENVIRONMENT__CLOUD_VM : translation_1.translation.PRODUCTS__REQUIRED_ENVIRONMENT__AIO);
    }
    return "";
}
exports.createPreventInstallationNoticeText = createPreventInstallationNoticeText;
function isSampleLibraryEnabled() {
    return true;
}
exports.isSampleLibraryEnabled = isSampleLibraryEnabled;
