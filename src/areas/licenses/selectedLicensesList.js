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
const translation_1 = require("../../services/translation/translation");
const collapsible_1 = require("../shared/controls/collapsible");
const bundleContent_1 = require("../shared/products/bundleContent");
const utils_1 = require("../../services/utils");
const common_1 = require("../../services/version/common");
const utils_2 = require("../utils");
const common_2 = require("./common");
const version_1 = __importDefault(require("../shared/controls/version"));
const closeIcon_1 = __importDefault(require("../shared/icons/closeIcon"));
const deviceIcon_1 = __importDefault(require("../shared/devices/deviceIcon"));
const SelectedLicensesList = (props) => {
    if (props.selectedDevices.length === 0) {
        return null;
    }
    let classes = `licenses ${props.classes}`;
    let content = React.createElement("ul", { role: "table", "aria-label": props.accessibility?.label }, props.selectedDevices.map(d => React.createElement(SelectedDeviceLicenseList, { device: d, key: d.id }, d.licenses.getSelected().map(l => React.createElement(SelectedLicenseListItem, { key: `license${l.id.toString()}`, license: l, onRemoveClick: () => props.onDeviceLicenseClicked(l) })))));
    return React.createElement(collapsible_1.Collapsible, { className: classes, title: translation_1.translation.DEVICES__DRAWER__SELECTED_PRODUCTS_SUMMARY, accessibility: { label: props.accessibility?.label } }, content);
};
exports.default = SelectedLicensesList;
const SelectedDeviceLicenseList = (props) => {
    let nickName = (0, common_2.getDeviceDisplayName)(props.device);
    return React.createElement(React.Fragment, null,
        React.createElement("li", { className: "device" },
            React.createElement(deviceIcon_1.default, { className: "icon", deviceType: props.device.type, circle: true }),
            React.createElement("label", { className: "name" }, nickName)),
        props.children);
};
const SelectedLicenseListItem = (props) => {
    let product = props.license.product;
    let className = `listItem license ${props.license.serialNumber ? "withSerial" : ""} focusListItemContainer`;
    let bundleAccessibility = { label: (0, utils_1.stringFormat)(translation_1.translation.GENERAL__BUNDLE_CONTENT_TITLE__ACCESSIBILITY, product.name) };
    let closeIconAccessibility = {
        label: (0, utils_1.stringFormat)(translation_1.translation.GENERAL__REMOVE_ICON_TITLE__ACCESSIBILITY, product.name, (0, common_1.versionMajorMinorFixToString)(props.license.version))
    };
    return React.createElement("li", { className: className, role: "row" },
        React.createElement("label", { className: "name" }, product.name),
        React.createElement("div", { className: "details" },
            !(0, utils_2.hideVersionNumber)(props.license.isSbs, product.sbsTierType, product.majorVersion) && React.createElement(version_1.default, { version: props.license.version }),
            product.isBundle &&
                React.createElement(bundleContent_1.BundleContent, { versionID: props.license.versionID, productName: product.name, accessibility: bundleAccessibility }),
            React.createElement("label", { className: "licenseTitle", title: props.license.licenseType }, props.license.licenseType)),
        props.license.serialNumber && React.createElement("label", { className: "serial" }, props.license.serialNumber),
        React.createElement("div", { role: "cell", className: "closeIconContainer" },
            React.createElement(closeIcon_1.default, { onClick: () => props.onRemoveClick(), accessibility: closeIconAccessibility, dataName: product.name, classes: "focusListItem" })));
};
