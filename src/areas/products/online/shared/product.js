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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
exports.Product = void 0;
const React = __importStar(require("react"));
const roundedCheckbox_1 = require("../../../shared/controls/roundedCheckbox");
const types_1 = require("../../types");
const componentDecorators_1 = require("../../../shared/componentDecorators");
const session_1 = require("../../../../session/session");
const bundleContent_1 = require("../../../shared/products/bundleContent");
const translation_1 = require("../../../../services/translation/translation");
const themeContext_1 = require("../../../contexts/themeContext");
const common_1 = require("../../../shared/common");
const types_2 = require("../../../shared/types");
const utils_1 = require("../../../../services/utils");
const wavesData_1 = require("../../../../services/configuration/waves/wavesData");
const openExternal_1 = require("../../../../services/externalProcess/openExternal");
const commonProductInfo_1 = require("./commonProductInfo");
const types_3 = require("../../../../services/analytics/types");
const onlineProductVersion_1 = __importDefault(require("./onlineProductVersion"));
const license_1 = __importDefault(require("./license"));
const licenseLocation_1 = __importDefault(require("./licenseLocation"));
const sampleLibraries_1 = __importDefault(require("../../shared/sampleLibraries"));
const installStatus_1 = __importDefault(require("../../../shared/products/installStatus"));
const licenseStatus_1 = __importDefault(require("../../../shared/products/licenseStatus"));
const openCloseToggle_1 = __importDefault(require("../../../shared/icons/openCloseToggle"));
const learnMore_1 = __importDefault(require("../../../shared/products/learnMore"));
const licenseWarranty_1 = __importDefault(require("../../../shared/products/licenseWarranty"));
const liceneType_1 = __importDefault(require("../../../shared/products/liceneType"));
const expiresRenews_1 = __importDefault(require("../../../shared/controls/expiresRenews"));
const classnames_1 = __importDefault(require("classnames"));
const paymentIssueColumn_1 = __importDefault(require("../../../shared/controls/paymentIssueColumn"));
const utils_2 = require("../../../utils");
class Product extends React.Component {
    constructor(props) {
        super(props);
        this.lastRenderedTimestamp = null;
        this.state = { expanded: false };
    }
    shouldComponentUpdate(nextProps, nextState) {
        let sortType = this.props.sortType;
        let nextSortType = nextProps.sortType;
        let updateSorting = [sortType, nextSortType].includes(types_1.eProductsViewSortType.warrantyEndDate);
        let result = (this.props.disabled !== nextProps.disabled) ||
            (this.props.allowLicenseSelection !== nextProps.allowLicenseSelection) ||
            (this.props.productWithMetadata.metadata.selected !== nextProps.productWithMetadata.metadata.selected) ||
            (this.state.expanded !== nextState.expanded) || (this.props.installOptions.installType !== nextProps.installOptions.installType) ||
            !!(this.lastRenderedTimestamp && this.lastRenderedTimestamp < nextProps.productWithMetadata.metadata.timestamp)
            || updateSorting;
        return result;
    }
    componentDidUpdate(prevProps, prevState) {
        const product = this.props.productWithMetadata.product;
        const expandable = product.licenses.length > 1;
        const hasWarrantyEndDate = product.getLatestWarrantyDate();
        if (expandable) {
            let expand = false;
            if (hasWarrantyEndDate && prevProps.sortType !== this.props.sortType && this.props.sortType === types_1.eProductsViewSortType.warrantyEndDate) {
                expand = true;
            }
            if (!prevProps.selectedLicense && this.props.selectedLicense) {
                expand = true;
            }
            expand && this.setState({ ...this.state, expanded: true });
        }
    }
    render() {
        this.lastRenderedTimestamp = this.props.productWithMetadata.metadata.timestamp;
        let metadata = this.props.productWithMetadata.metadata;
        let product = this.props.productWithMetadata.product;
        let hasMultipleLicenses = metadata.myLicensesCount > 1;
        let hasSingleLicense = metadata.myLicensesCount === 1;
        let licenseMetadataWithIssue = metadata.licensesMetadata.find(l => l.isSBSPaymentIssue);
        let isPaymentIssue = !!licenseMetadataWithIssue && hasSingleLicense;
        let showCheckbox = !this.props.disabled;
        let className = (0, classnames_1.default)("container", { expanded: this.state.expanded }, "focusTabContainer", { "inactive": this.props.inactive });
        let label = metadata.sbsTierType ? product.name
            : (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__SELECT_PRODUCT_TITLE__ACCESSIBILITY, product.name, product.majorVersion.toString());
        let accessibility = {
            label: label
        };
        let toggleStatusTitle = this.state.expanded ? translation_1.translation.GENERAL__HIDE_TITLE__ACCESSIBILITY : translation_1.translation.GENERAL__SHOW_TITLE__ACCESSIBILITY;
        return React.createElement("div", { className: className, role: "row" },
            React.createElement("div", { className: `product ${showCheckbox ? "" : "disabled"}`, onClick: e => hasMultipleLicenses && this.onToggleLicenseView(e), "data-product": metadata.key, role: "cell" },
                showCheckbox && React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: metadata.selected, accessibility: accessibility, dataName: product.name, focus: common_1.FOCUSABLE, disabled: metadata.driverSelectionLocked, onClick: () => showCheckbox && this.props.onProductClick(this.props.productWithMetadata) }),
                React.createElement(commonProductInfo_1.CommonProductInfo, { hasImageFileName: product.hasImageFileName, imageFileName: product.imageFileName, name: metadata.name, hasMultipleLicenses: hasMultipleLicenses, myLicensesCount: metadata.myLicensesCount },
                    this.renderMoreInformation(metadata, this.props.installOptions),
                    hasSingleLicense && this.renderSingleLicenseInformation(metadata.licensesMetadata[0])),
                hasSingleLicense && React.createElement(licenseWarranty_1.default, { license: metadata.licensesMetadata[0], content: types_2.eUtmContent.myProducts }),
                !this.state.expanded && metadata.promotedLicense && React.createElement(licenseLocation_1.default, { licenseMetadata: metadata.promotedLicense }),
                !isPaymentIssue && (metadata.installable
                    ? React.createElement(installStatus_1.default, { installed: metadata.isInstalled, relatedVersion: metadata.relatedInstalledVersion, unlocked: metadata.unlocksRelatedVersion, partial: metadata.canBeUninstalled && !metadata.isInstalled })
                    : React.createElement(learnMore_1.default, { majorVersion: metadata.majorVersion })),
                !isPaymentIssue && React.createElement(licenseStatus_1.default, { activated: metadata.activated, relatedVersion: metadata.relatedActivatedVersion, unlocks: metadata.unlockedByRelatedVersion }),
                isPaymentIssue && React.createElement(paymentIssueColumn_1.default, { license: licenseMetadataWithIssue }),
                hasMultipleLicenses &&
                    React.createElement(openCloseToggle_1.default, { open: !this.state.expanded, accessibility: { label: (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__LICENSE_LIST_TITLE__ACCESSIBILITY, toggleStatusTitle, metadata.name) } })),
            this.state.expanded && this.renderLicenses());
    }
    renderMoreInformation(metadata, installOptions) {
        return React.createElement("div", { className: "more" },
            React.createElement(onlineProductVersion_1.default, { productWithMetadata: this.props.productWithMetadata }),
            metadata.isBundle && React.createElement(bundleContent_1.BundleContent, { versionID: metadata.serverVersionID, productName: metadata.name }),
            this.props.productWithMetadata.product.isLicenseOnly &&
                React.createElement("label", { className: "licenseOnly", "aria-hidden": true }, translation_1.translation.PRODUCTS__LICENSE_ONLY__TEXT),
            !!this.props.productWithMetadata.product.storePage &&
                React.createElement("a", { draggable: false, href: "#", "aria-label": (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__VIEW_STORE_PAGE__TITLE, metadata.name), onClick: e => this.onViewStorePageClick(e) }, translation_1.translation.PRODUCTS__VIEW_STORE_PAGE__LINK),
            metadata.hasBinaryUpdate && (installOptions.installType === types_1.eSoftwareInstallOptions.install || installOptions.installType === types_1.eSoftwareInstallOptions.licensesOnly) &&
                React.createElement("label", { className: "hasUpdate", "aria-hidden": true }, translation_1.translation.PRODUCTS__UPDATE__TEXT),
            React.createElement(sampleLibraries_1.default, { productWithMetaData: this.props.productWithMetadata, disabled: !metadata.installable || [types_1.eSoftwareInstallOptions.installRemotely, types_1.eSoftwareInstallOptions.uninstall].includes(installOptions.installType) || !(0, utils_2.isSampleLibraryEnabled)(), alreadyCovered: metadata.areSamplesCovered, inactive: this.props.inactive, onRelatedProductClick: this.props.onRelatedProductClick }));
    }
    renderSingleLicenseInformation(licenseMetadata) {
        return licenseMetadata.isSbs && React.createElement("div", { className: "sbsInfo conditionalWrap" },
            React.createElement(liceneType_1.default, { license: licenseMetadata }),
            licenseMetadata.expirationDateString && React.createElement(expiresRenews_1.default, { license: licenseMetadata }));
    }
    renderLicenses() {
        if (!this.state.expanded || !session_1.session.currentlyLoggedIn || this.props.productWithMetadata.metadata.myLicensesCount < 2) {
            return null;
        }
        let licenses = this.props.productWithMetadata.metadata.licensesMetadata;
        let sorting = this.props.filter.sorting;
        let factor = (sorting.direction === types_2.eSortDirection.desc) ? -1 : 1;
        let noDateTs = (sorting.direction === types_2.eSortDirection.desc) ? 0 : Number.MAX_SAFE_INTEGER;
        let disabled = !this.props.allowLicenseSelection || !this.props.productWithMetadata.metadata.installable || this.props.installOptions.installType === types_1.eSoftwareInstallOptions.uninstall;
        if (sorting.sortType === types_1.eProductsViewSortType.warrantyEndDate) {
            licenses.sort((a, b) => Product.licenseWarrantySortMethod(a, b, noDateTs) * factor);
        }
        return React.createElement("ul", { className: "licenses", role: "cell" }, licenses.map(l => React.createElement("li", { key: l.id.toString(), className: "focusListItemContainer" },
            React.createElement(license_1.default, { license: l, product: this.props.productWithMetadata.product, productName: this.props.productWithMetadata.metadata.name, disabled: disabled, toggleLicenseSelection: l => this.props.onLicenseClick(this.props.productWithMetadata, l) }))));
    }
    onToggleLicenseView(_) {
        this.setState({ ...this.state, expanded: !this.state.expanded });
    }
    async onViewStorePageClick(_) {
        let term = (0, utils_1.pascalCaseToReadableString)(this.props.filter.group);
        let url = wavesData_1.wavesData.getProductStorePage(this.props.productWithMetadata.product, term?.toLocaleUpperCase());
        await openExternal_1.openExternal.open(url);
        let events = {
            ga: [{
                    eventName: types_3.eAnalyticsEvents.onStorePageClick,
                    parameters: {
                        "product": this.props.productWithMetadata.product.name,
                    }
                }]
        };
        await session_1.session.runAnalyticsEvent(events);
    }
    static licenseWarrantySortMethod(a, b, noDateTs) {
        return (0, utils_1.compareDates)(b.warrantyEndDate, a.warrantyEndDate, noDateTs);
    }
}
exports.Product = Product;
Product.contextType = themeContext_1.ThemeContext;
__decorate([
    componentDecorators_1.stopEvent
], Product.prototype, "onToggleLicenseView", null);
__decorate([
    componentDecorators_1.stopEvent
], Product.prototype, "onViewStorePageClick", null);
