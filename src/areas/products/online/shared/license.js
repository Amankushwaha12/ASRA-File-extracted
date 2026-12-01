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
const classnames_1 = __importDefault(require("classnames"));
const translation_1 = require("../../../../services/translation/translation");
const roundedCheckbox_1 = require("../../../shared/controls/roundedCheckbox");
const bundleContent_1 = require("../../../shared/products/bundleContent");
const common_1 = require("../../../../services/version/common");
const common_2 = require("../../../shared/common");
const utils_1 = require("../../../../services/utils");
const utils_2 = require("../../../utils");
const productIcon_1 = __importDefault(require("../../../shared/icons/productIcon"));
const version_1 = __importDefault(require("../../../shared/controls/version"));
const licenseLocation_1 = __importDefault(require("./licenseLocation"));
const licenseStatus_1 = __importDefault(require("../../../shared/products/licenseStatus"));
const liceneType_1 = __importDefault(require("../../../shared/products/liceneType"));
const expiresRenews_1 = __importDefault(require("../../../shared/controls/expiresRenews"));
const licenseWarranty_1 = __importDefault(require("../../../shared/products/licenseWarranty"));
const paymentIssueColumn_1 = __importDefault(require("../../../shared/controls/paymentIssueColumn"));
const License = (props) => {
    let license = props.license;
    let disabled = props.disabled || !props.license.canBeActivated;
    let className = (0, classnames_1.default)("license", { disabled });
    let isPaymentIssue = !!props.license.isSBSPaymentIssue;
    let accessibilityLabel = props.product.sbsTierType
        ? (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__SELECT_VERSION_LESS_LICENSE_TITLE__ACCESSIBILITY, license.licenseType, props.productName)
        : (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__SELECT_LICENSE_TITLE__ACCESSIBILITY, license.licenseType, props.productName, (0, common_1.versionMajorMinorFixToString)(license.version));
    let accessibility = { label: accessibilityLabel };
    return React.createElement("div", { className: className, "data-license-id": license.id, "aria-hidden": disabled },
        !disabled && React.createElement(roundedCheckbox_1.RoundedCheckbox, { isRadioButton: true, checked: license.selected, accessibility: accessibility, onClick: () => !disabled && props.toggleLicenseSelection(props.license), focus: common_2.FOCUSABLE }),
        React.createElement(productIcon_1.default, { hasImageFileName: props.product.hasImageFileName, productImageFileName: props.product.imageFileName }),
        React.createElement("div", { className: "info", "aria-hidden": true },
            React.createElement(liceneType_1.default, { license: props.license }),
            React.createElement("div", { className: "licenseInfo" },
                !(0, utils_2.hideVersionNumber)(props.license.isSbs, props.product.sbsTierType, props.product.majorVersion) && React.createElement(version_1.default, { version: license.version }),
                license.isBundle && React.createElement(bundleContent_1.BundleContent, { versionID: license.versionID, productName: props.productName })),
            !!license.expirationDateString && React.createElement(expiresRenews_1.default, { license: license })),
        React.createElement(licenseWarranty_1.default, { license: license }),
        React.createElement(licenseLocation_1.default, { licenseMetadata: license }),
        !isPaymentIssue && React.createElement(licenseStatus_1.default, { activated: license.activatedOnThisMachine }),
        isPaymentIssue && React.createElement(paymentIssueColumn_1.default, { license: props.license }));
};
exports.default = License;
