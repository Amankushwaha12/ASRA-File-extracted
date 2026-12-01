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
const roundedCheckbox_1 = require("../../shared/controls/roundedCheckbox");
const utils_1 = require("../../../services/utils");
const osService_1 = require("../../../services/os/osService");
const translation_1 = require("../../../services/translation/translation");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
const common_1 = require("../../shared/common");
const productIcon_1 = __importDefault(require("../../shared/icons/productIcon"));
const sampleLibraries_1 = __importDefault(require("../shared/sampleLibraries"));
const offlineInstallerProductVersion_1 = __importDefault(require("./offlineInstallerProductVersion"));
const OfflineInstallerProduct = (props) => {
    let product = props.productWithMetaData.product;
    let metadata = props.productWithMetaData.metadata;
    let incompatible = props.forOS !== osService_1.osService.osType || centralSettings_1.centralSettings.unsupportedRepositories.has(metadata.repositoryKey);
    let disabled = incompatible || props.disabled;
    let className = (0, classnames_1.default)("product", { incompatible, disabled });
    let accessibility = { label: (0, utils_1.stringFormat)(translation_1.translation.OFFLINE_INSTALLER__SELECT_PRODUCT_TITLE__ACCESSIBILITY, product.name, product.majorVersion.toString()) };
    return React.createElement("div", { className: className, "data-product": metadata.key },
        !disabled &&
            React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: metadata.selected, accessibility: accessibility, focus: common_1.FOCUSABLE, onClick: () => props.onProductClick(props.installerWrapper, props.productWithMetaData) }),
        React.createElement(productIcon_1.default, { hasImageFileName: product.hasImageFileName, productImageFileName: product.imageFileName }),
        React.createElement("div", { className: "info" },
            React.createElement("label", { className: "productName" }, metadata.name),
            React.createElement("div", { className: "more" },
                React.createElement(offlineInstallerProductVersion_1.default, { productWithMetadata: props.productWithMetaData }),
                React.createElement(sampleLibraries_1.default, { productWithMetaData: props.productWithMetaData, disabled: disabled, alreadyCovered: metadata.areSamplesCovered, onRelatedProductClick: (p, options) => props.onRelatedProductClick(props.installerWrapper, p, options) }))));
};
exports.default = OfflineInstallerProduct;
