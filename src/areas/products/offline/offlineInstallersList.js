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
const offlineInstaller_1 = require("./offlineInstaller");
const types_1 = require("../types");
const scrollbar_1 = __importDefault(require("../../shared/controls/scrollbar"));
const common_1 = require("./common");
const productTypeFilter_1 = require("../../shared/productTypeFilter");
const translation_1 = require("../../../services/translation/translation");
const osService_1 = require("../../../services/os/osService");
const types_2 = require("../../../services/os/types");
const offlineInstallersListHeader_1 = __importDefault(require("./offlineInstallersListHeader"));
const OfflineInstallersList = (props) => {
    let hasActive = props.offlineInstallers.some(av => av.isActive);
    let installers = (0, common_1.sortInstallers)(props.offlineInstallers, props.offlineInstallerFilter);
    let productRepositoryFilter = getRepositoryFilter(installers);
    return React.createElement(React.Fragment, null,
        React.createElement("div", { className: "tabs", key: "tabs" },
            React.createElement(productTypeFilter_1.ProductTypeFilter, { majorVersionFilter: props.filter, setFilter: props.setFilter, showSoundGridApplications: productRepositoryFilter.showSoundGridApplications, showPlugins: productRepositoryFilter.showPlugins, showPluginSubscriptions: productRepositoryFilter.showPluginSubscriptions, showApplicationSubscriptions: productRepositoryFilter.showApplicationSubscriptions, showUpdates: false, showMainLicenses: false, showSecondLicenses: false, classes: "productsFilters", accessibility: { label: translation_1.translation.PRODUCTS__VIEW_FILTER_TITLE__ACCESSIBILITY } })),
        React.createElement(scrollbar_1.default, null,
            React.createElement("div", { key: "headers", className: "headers" },
                React.createElement(offlineInstallersListHeader_1.default, { onColumnHeaderClick: c => props.onColumnHeaderClick(c), sortDirection: props.offlineInstallerFilter.sorting.direction, sortBy: props.offlineInstallerFilter.sorting.sortType })),
            React.createElement("ul", { className: "list installersList" }, installers.map((oli, i) => React.createElement("li", { key: `${oli.installer.folder}_${i.toString()}` },
                React.createElement(offlineInstaller_1.OfflineInstaller, { installerWrapper: oli, shouldHandleLicenses: props.shouldHandleLicenses, freeText: props.freeText, onFreeTextChanged: props.onFreeTextChanged, filter: props.filter, setFilter: props.setFilter, disabled: !oli.isSupported || hasActive && !oli.isActive, toggleSelectAll: props.toggleSelectAll, onRelatedProductClick: props.onRelatedProductClick, onProductClick: props.onProductClick }))))),
        ";");
};
function getRepositoryFilter(installers) {
    let showSoundGridApplications = false;
    let showPluginSubscriptions = false;
    let showApplicationSubscriptions = false;
    let showPlugins = new Set();
    for (let installer of installers) {
        const productCollection = (osService_1.osService.osType === types_2.eOSType.mac) ? installer.macProducts : installer.windowsProducts;
        const productCollectionFilter = productCollection.getRepositoryFilter(types_1.eProductsGroupType.offline);
        showSoundGridApplications ||= productCollectionFilter.showSoundGridApplications;
        showPluginSubscriptions ||= productCollectionFilter.showPluginSubscriptions;
        showApplicationSubscriptions ||= productCollectionFilter.showApplicationSubscriptions;
        productCollectionFilter.showPlugins.forEach(repo => showPlugins.add(repo));
    }
    return {
        showPluginSubscriptions,
        showApplicationSubscriptions,
        showSoundGridApplications,
        showPlugins: [...showPlugins],
        showUpdates: false,
        showMainLicenses: false,
        showSecondLicenses: false
    };
}
exports.default = OfflineInstallersList;
