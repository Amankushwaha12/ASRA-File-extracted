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
exports.ProductsList = void 0;
const React = __importStar(require("react"));
const types_1 = require("../../types");
const product_1 = require("./product");
const translation_1 = require("../../../../services/translation/translation");
const roundedCheckbox_1 = require("../../../shared/controls/roundedCheckbox");
const types_2 = require("../../../shared/types");
const scrollbar_1 = __importDefault(require("../../../shared/controls/scrollbar"));
const selectionList_1 = require("../../../shared/list/selectionList");
const userSettings_1 = require("../../../../services/configuration/user/userSettings");
const productTypeFilter_1 = require("../../../shared/productTypeFilter");
const common_1 = require("../../../shared/common");
const utils_1 = require("../../../../services/utils");
const common_2 = require("../../common");
const productsListHeader_1 = __importDefault(require("./productsListHeader"));
const emptySearch_1 = __importDefault(require("../../../shared/list/emptySearch"));
const emptyProducts_1 = __importDefault(require("../../../shared/list/emptyProducts"));
class ProductsList extends React.Component {
    constructor(props) {
        super(props);
        this.state = {};
    }
    render() {
        let filter = { ...this.props.filter, freeText: this.props.freeText };
        let products = this.props.productCollection.getProducts(filter);
        let productsFilter = this.props.productCollection.getRepositoryFilter(filter.group);
        let tabs = this.renderTabs(productsFilter);
        let isEmpty = this.props.productCollection.isEmptyWithCurrentFilter();
        let isSearchEmpty = this.props.freeText && isEmpty;
        return React.createElement(React.Fragment, null,
            tabs,
            React.createElement(scrollbar_1.default, { key: "scrollable" },
                React.createElement("div", { className: "headers", "data-tour-id": "productListHeader" }, !isSearchEmpty &&
                    React.createElement(productsListHeader_1.default, { sortBy: filter.sorting.sortType, sortDirection: filter.sorting.direction, onColumnHeaderClick: columnType => this.onProductHeaderClick(columnType) }, this.renderSelectAllCheckbox())),
                React.createElement("ul", { className: `list productsList ${this.props.disabled ? "disabled" : ""} focusListContainer`, role: "table", "data-tour-id": "productList", "aria-label": (0, utils_1.stringFormat)(translation_1.translation.GENERAL__LIST_TITLE__ACCESSIBILITY, common_2.PRODUCT_GROUP_NAMES_HELPER[this.props.filter.group]) }, products.map(bp => React.createElement("li", { hidden: !bp.metadata.filterHit, key: bp.metadata.key, className: "focusListItemContainer" },
                    React.createElement(product_1.Product, { productWithMetadata: bp, key: bp.metadata.key, allowLicenseSelection: this.props.allowLicenseSelection, onProductClick: this.props.onProductClick, onRelatedProductClick: this.props.onRelatedProductClick, onLicenseClick: this.props.onLicenseClick, disabled: this.props.disabled || !bp.metadata.installable, installOptions: this.props.installOptions, filter: this.props.filter, sortType: this.props.filter.sorting.sortType, selectedLicense: bp.metadata.licensesMetadata.find(l => l.selected), inactive: !this.isProductSelectable(bp) }))))),
            isSearchEmpty && React.createElement(emptySearch_1.default, null),
            isEmpty && !isSearchEmpty && React.createElement(emptyProducts_1.default, null));
    }
    renderTabs(productRepositoryFilter) {
        let tabs = [{
                caption: translation_1.translation.PRODUCTS__MY_PRODUCTS__TAB__TITLE,
                value: types_1.eProductsGroupType.myProducts,
                classes: this.props.filter.group === types_1.eProductsGroupType.myProducts ? "hotspotItem" : "",
                selected: this.props.filter.group === types_1.eProductsGroupType.myProducts,
                accessibility: { role: "tab", label: translation_1.translation.PRODUCTS__MY_PRODUCTS__TAB__TITLE }
            }, {
                caption: translation_1.translation.PRODUCTS__SUBSCRIPTIONS__TAB__TITLE,
                value: types_1.eProductsGroupType.creativeAccess,
                classes: this.props.filter.group === types_1.eProductsGroupType.creativeAccess ? "hotspotItem" : "",
                selected: this.props.filter.group === types_1.eProductsGroupType.creativeAccess,
                accessibility: { role: "tab", label: translation_1.translation.PRODUCTS__SUBSCRIPTIONS__TAB__TITLE }
            },
            {
                caption: translation_1.translation.PRODUCTS__ALL_PRODUCTS__TAB__TITLE,
                value: types_1.eProductsGroupType.allProducts,
                classes: this.props.filter.group === types_1.eProductsGroupType.allProducts ? "hotspotItem" : "",
                selected: this.props.filter.group === types_1.eProductsGroupType.allProducts,
                accessibility: { role: "tab", label: translation_1.translation.PRODUCTS__ALL_PRODUCTS__TAB__TITLE }
            },
        ];
        if (this.props.installOptions.installType !== types_1.eSoftwareInstallOptions.createInstaller) {
            tabs.push({
                caption: translation_1.translation.PRODUCTS__UNINSTALL__TAB__TITLE,
                value: types_1.eProductsGroupType.uninstall,
                classes: this.props.filter.group === types_1.eProductsGroupType.uninstall ? "hotspotItem" : "",
                selected: this.props.filter.group === types_1.eProductsGroupType.uninstall,
                accessibility: { role: "tab", label: translation_1.translation.PRODUCTS__UNINSTALL__TAB__TITLE }
            });
        }
        let showFilter = this.props.filter.group !== types_1.eProductsGroupType.creativeAccess;
        return React.createElement("div", { className: "tabs", key: "tabs" },
            React.createElement(selectionList_1.SelectionList, { items: tabs, onSelectionChanged: item => this.onTabGroupClick(item), focus: common_1.FOCUSABLE, focusListContainer: true, accessibility: { role: "tablist" } }),
            showFilter && React.createElement(productTypeFilter_1.ProductTypeFilter, { majorVersionFilter: this.props.filter, setFilter: this.props.setFilter, showSoundGridApplications: productRepositoryFilter.showSoundGridApplications, showPlugins: productRepositoryFilter.showPlugins, showPluginSubscriptions: productRepositoryFilter.showPluginSubscriptions, showApplicationSubscriptions: productRepositoryFilter.showApplicationSubscriptions, showUpdates: productRepositoryFilter.showUpdates, showMainLicenses: false, showSecondLicenses: false, onLegacyProductsFilterClick: this.props.onLegacyProductsFilterClick, classes: "productsFilters", accessibility: { label: translation_1.translation.PRODUCTS__VIEW_FILTER_TITLE__ACCESSIBILITY } }));
    }
    renderSelectAllCheckbox() {
        let selectAllGroups = [types_1.eProductsGroupType.myProducts, types_1.eProductsGroupType.uninstall];
        if (this.props.disabled || (!selectAllGroups.includes(this.props.filter.group) && !userSettings_1.userSettings.advancedMode.showSelectAllForAllProducts)) {
            return null;
        }
        let hasUnselected = this.props.productCollection.hasUnselectedWithCurrentFilter() && !this.areAllRemoteProductsSelected();
        let checked = !hasUnselected && !this.props.productCollection.isEmptyWithCurrentFilter() && this.props.productCollection.hasSelected();
        let accessibility = {
            label: translation_1.translation.PRODUCTS__SELECT_ALL_TITLE__ACCESSIBILITY
        };
        return React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: checked, focus: common_1.FOCUSABLE, dataName: translation_1.translation.PRODUCTS__SELECT_ALL_TITLE__ACCESSIBILITY, accessibility: accessibility, onClick: () => this.props.onToggleSelectAll(hasUnselected) });
    }
    onProductHeaderClick(sortType) {
        let newFilter = { ...this.props.filter };
        if (newFilter.sorting.sortType !== sortType) {
            newFilter.sorting.sortType = sortType;
        }
        else {
            newFilter.sorting.direction = newFilter.sorting.direction === types_2.eSortDirection.asc ? types_2.eSortDirection.desc : types_2.eSortDirection.asc;
        }
        this.props.setFilter(newFilter);
    }
    onTabGroupClick(item) {
        this.props.onTabGroupClick(item.value);
    }
    isProductSelectable(product) {
        let selectableProducts = this.props.remoteUrlProducts?.products;
        return !selectableProducts || selectableProducts.some(p => p.serverVersion.versionID === product.metadata.serverVersionID);
    }
    areAllRemoteProductsSelected() {
        return !!this.props.remoteUrlProducts && this.props.productCollection.getSelected().length === this.props.remoteUrlProducts.products.length;
    }
}
exports.ProductsList = ProductsList;
