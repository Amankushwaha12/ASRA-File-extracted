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
const session_1 = require("../../session/session");
const bundleContent_1 = require("../shared/products/bundleContent");
const translation_1 = require("../../services/translation/translation");
const types_1 = require("./types");
const utils_1 = require("../../services/utils");
const utils_2 = require("../utils");
const version_1 = __importDefault(require("../shared/controls/version"));
const liceneType_1 = __importDefault(require("../shared/products/liceneType"));
const recoverableInfo_1 = __importDefault(require("./recoverableInfo"));
const expiresRenews_1 = __importDefault(require("../shared/controls/expiresRenews"));
const DeviceLicenseInfo = (props) => {
    let loggedIn = session_1.session.currentlyLoggedIn;
    let productName = props.product.name;
    let license = props.deviceLicense;
    let showBundleContent = props.product.isBundle && props.deviceLicense.myLicense;
    let showRecoverableInfo = props.deviceActionType === types_1.eDeviceActionType.recover && license.myLicense && !license.isFixed && !license.isRecoverable;
    return React.createElement("div", { className: "info", "aria-hidden": true },
        React.createElement("label", { className: "productName" }, productName),
        React.createElement("div", { className: "licenseInfo" },
            !(0, utils_2.hideVersionNumber)(props.deviceLicense.isSbs, props.product.sbsTierType, props.product.majorVersion) && React.createElement(version_1.default, { version: props.deviceLicense.version }),
            showBundleContent && React.createElement(bundleContent_1.BundleContent, { productName: productName, versionID: props.deviceLicense.versionID }),
            React.createElement(liceneType_1.default, { license: props.deviceLicense }),
            showRecoverableInfo && React.createElement(recoverableInfo_1.default, { license: props.deviceLicense })),
        React.createElement("div", { className: "more" },
            props.deviceLicense.myLicense && props.deviceLicense.serialNumber &&
                React.createElement("label", { className: "serial" }, props.deviceLicense.serialNumber),
            !props.deviceLicense.myLicense && loggedIn && React.createElement("label", { className: "serial otherUser" }, (0, utils_1.stringFormat)(translation_1.translation.DEVICES__OTHER_USERS_LICENSE_TITLE, props.deviceLicense.clientName ?? translation_1.translation.GENERAL__UNKNOWN__CLIENT_NAME)),
            license.expirationDateString && React.createElement(expiresRenews_1.default, { license: license })));
};
exports.default = DeviceLicenseInfo;
