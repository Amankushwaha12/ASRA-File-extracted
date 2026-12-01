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
const types_1 = require("../types");
const collapsible_1 = require("../../shared/controls/collapsible");
const bundleContent_1 = require("../../shared/products/bundleContent");
const translation_1 = require("../../../services/translation/translation");
const common_1 = require("../../shared/common");
const utils_1 = require("../../../services/utils");
const common_2 = require("../../../services/version/common");
const utils_2 = require("../../utils");
const types_2 = require("../../../products/types");
const version_1 = __importDefault(require("../../shared/controls/version"));
const productsDrawerUpdatesList_1 = __importDefault(require("./productsDrawerUpdatesList"));
const closeIcon_1 = __importDefault(require("../../shared/icons/closeIcon"));
const liceneType_1 = __importDefault(require("../../shared/products/liceneType"));
const ProductsDrawerList = (props) => {
    if (props.products.length === 0) {
        return null;
    }
    let classes = `products ${props.classes}`;
    let products = [];
    let updated = [];
    let infra = [];
    for (let p of props.products) {
        if (props.differentiateUpdates && (p.metadata.hasBinaryUpdate || p.metadata.hasNewContent)) {
            updated.push(p);
        }
        else {
            (p.metadata.availability === types_2.eAvailability.internal ? infra : products).push(p);
        }
    }
    products = [...products, ...infra];
    return React.createElement(collapsible_1.Collapsible, { defaultCollapsed: false, className: classes, title: props.title, focus: common_1.FOCUSABLE, accessibility: { label: translation_1.translation.PRODUCTS__SELECTED_PRODUCTS_SUMMARY_TITLE } },
        React.createElement("ul", { role: "table", "aria-label": props.accessibility?.label },
            products.map(p => React.createElement(ProductsListItem, { key: p.metadata.key, product: p, showLicense: props.showLicenses, installType: props.installOptions.installType, onRemoveClick: () => props.onSelectedProductChanged(p) })),
            updated.length > 0 &&
                React.createElement(productsDrawerUpdatesList_1.default, { products: updated, key: "updates", onRemoveClick: () => props.onAllUpdatesRemoved() })));
};
exports.default = ProductsDrawerList;
const ProductsListItem = (props) => {
    let metadata = props.product.metadata;
    let selectedLicense = metadata.promotedLicense && metadata.promotedLicense.selected ? metadata.promotedLicense
        : metadata.licensesMetadata.find(l => l.selected);
    let version;
    let versionID;
    let majorVersion;
    let newVersion = null;
    let bundleAccessibility = { label: (0, utils_1.stringFormat)(translation_1.translation.GENERAL__BUNDLE_CONTENT_TITLE__ACCESSIBILITY, metadata.name) };
    let closeIconLabel;
    let promotedLicense = metadata.promotedLicense || null;
    let versionInfo = null;
    if (selectedLicense) {
        version = selectedLicense.version;
        versionID = selectedLicense.versionID;
        majorVersion = selectedLicense.product.majorVersion;
        closeIconLabel = (0, utils_1.stringFormat)(translation_1.translation.GENERAL__REMOVE_ICON_TITLE__ACCESSIBILITY, metadata.name, (0, common_2.versionMajorMinorFixToString)(version));
    }
    else {
        version = props.product.product.serverVersion.licenseVersion || (promotedLicense ? promotedLicense.version : null);
        versionID = props.product.metadata.serverVersionID || (promotedLicense ? promotedLicense.versionID : null);
        majorVersion = props.product.product.majorVersion || promotedLicense?.product.majorVersion;
        if (version && promotedLicense && (0, common_2.compareVersions)(promotedLicense.version, version) > 0) {
            version = promotedLicense.version;
            versionID = promotedLicense.versionID || versionID;
        }
        if (!!version) {
            closeIconLabel = metadata.sbsTierType ? metadata.name
                : (0, utils_1.stringFormat)(translation_1.translation.GENERAL__REMOVE_ICON_TITLE__ACCESSIBILITY, metadata.name, (0, common_2.versionMajorMinorFixToString)(version));
        }
        closeIconLabel ||= "";
    }
    if (metadata.hasBinaryUpdate && props.product.product.installations.length > 0 && props.installType !== types_1.eSoftwareInstallOptions.installRemotely) {
        version = props.product.product.installations.find(i => i.installedVersion.major > 0)?.installedVersion;
        versionID = props.product.product.serverVersion.versionID;
        newVersion = props.product.product.serverVersion.binaryVersion;
        versionInfo = React.createElement("label", null, `${(0, common_2.versionToString)(version)} > ${(0, common_2.versionToString)(newVersion)}`);
        closeIconLabel = (0, utils_1.stringFormat)(translation_1.translation.GENERAL__REMOVE_ICON_TITLE__ACCESSIBILITY, metadata.name, (0, common_2.versionMajorMinorFixToString)(newVersion));
    }
    else if (version && !(0, utils_2.hideVersionNumber)((selectedLicense ?? promotedLicense)?.isSbs, metadata.sbsTierType, majorVersion)) {
        versionInfo = React.createElement(version_1.default, { version: version });
    }
    return React.createElement("li", { className: "listItem focusListItemContainer", role: "row" },
        React.createElement("label", { className: "name" }, metadata.name),
        React.createElement("div", { className: "details", "aria-hidden": true },
            versionInfo,
            metadata.isBundle && versionID && React.createElement(bundleContent_1.BundleContent, { versionID: versionID, productName: metadata.name, accessibility: bundleAccessibility }),
            props.showLicense && selectedLicense && React.createElement(liceneType_1.default, { license: selectedLicense })),
        React.createElement("div", { role: "cell", className: "closeIconContainer" }, props.product.metadata.availability !== types_2.eAvailability.internal &&
            React.createElement(closeIcon_1.default, { onClick: () => props.onRemoveClick(), classes: "focusListItem focusTabItem", accessibility: { label: closeIconLabel }, dataName: metadata.name })));
};
