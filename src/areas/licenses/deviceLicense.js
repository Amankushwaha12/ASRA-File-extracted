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
const React = __importStar(require("react"));
const types_1 = require("./types");
const roundedCheckbox_1 = require("../shared/controls/roundedCheckbox");
const translation_1 = require("../../services/translation/translation");
const types_2 = require("../shared/types");
const types_3 = require("../../services/configuration/central/types");
const utils_1 = require("../../services/utils");
const common_1 = require("../shared/common");
const productIcon_1 = __importDefault(require("../shared/icons/productIcon"));
const deviceLicenseInfo_1 = __importDefault(require("./deviceLicenseInfo"));
const licenseWarranty_1 = __importDefault(require("../shared/products/licenseWarranty"));
const classnames_1 = __importDefault(require("classnames"));
const paymentIssueColumn_1 = __importDefault(require("../shared/controls/paymentIssueColumn"));
const DeviceLicense = (props) => {
    let deviceLicense = props.deviceLicense;
    let product = props.deviceLicense.product;
    let disabled = props.disabled ||
        !deviceLicense.myLicense ||
        (deviceLicense.activatedOnOtherMachine && !deviceLicense.isRecoverable) ||
        (props.deviceActionType === types_1.eDeviceActionType.activate && !deviceLicense.canBeMoved) ||
        (props.deviceActionType === types_1.eDeviceActionType.recover && !deviceLicense.isRecoverable);
    let isPaymentIssue = !!deviceLicense.isSBSPaymentIssue;
    let className = (0, classnames_1.default)("license", { disabled }, { "inactive": props.inactive });
    let accessibilityLabel = product.isLicensed && product.sbsTierType === types_3.eSubscriptionTier.none
        ? (0, utils_1.stringFormat)(translation_1.translation.DEVICES__SELECT_LICENSE_TITLE__ACCESSIBILITY, product.name, product.majorVersion.toString(), deviceLicense.licenseType, deviceLicense.expirationDateString)
        : (0, utils_1.stringFormat)(translation_1.translation.DEVICES__SELECT_VERSION_LESS_LICENSE_TITLE__ACCESSIBILITY, product.name, deviceLicense.licenseType, deviceLicense.expirationDateString);
    let accessibility = { label: accessibilityLabel };
    return React.createElement("div", { className: className, "data-license-product": `${product.name}_${product.majorVersion}` },
        !disabled &&
            React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: deviceLicense.selected, accessibility: accessibility, dataName: product.name, focus: common_1.FOCUSABLE, onClick: () => !disabled && props.onDeviceLicenseClick(props.deviceLicense) }),
        React.createElement(productIcon_1.default, { hasImageFileName: product.hasImageFileName, productImageFileName: product.imageFileName }),
        React.createElement(deviceLicenseInfo_1.default, { deviceLicense: deviceLicense, product: product, deviceActionType: props.deviceActionType }),
        React.createElement(licenseWarranty_1.default, { license: props.deviceLicense, content: types_2.eUtmContent.licenses }),
        isPaymentIssue && React.createElement(paymentIssueColumn_1.default, { license: deviceLicense }));
};
exports.default = DeviceLicense;
