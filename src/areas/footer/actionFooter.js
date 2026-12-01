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
exports.ActionFooter = void 0;
const React = __importStar(require("react"));
const componentDecorators_1 = require("../shared/componentDecorators");
const translation_1 = require("../../services/translation/translation");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const keyNames_1 = require("../shared/keyNames");
const common_1 = require("../shared/common");
const utils_1 = require("../../services/utils");
const session_1 = require("../../session/session");
const internalLink_1 = require("../shared/links/internalLink");
const common_2 = require("../main/common");
const types_1 = require("../products/types");
const externalLink_1 = require("../shared/links/externalLink");
const types_2 = require("../main/types");
const offlineInstallerService_1 = require("../../services/offlineInstaller/offlineInstallerService");
const personalizedBannerService_1 = require("../../services/marketing/personalizedBannerService");
const decorators_1 = require("../../services/decorators/decorators");
const classnames_1 = __importDefault(require("classnames"));
const offersBadge_1 = __importDefault(require("./offers/offersBadge"));
const offersFooterContent_1 = __importDefault(require("./offers/offersFooterContent"));
const openCloseToggle_1 = __importDefault(require("../shared/icons/openCloseToggle"));
class ActionFooter extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            collapsed: true,
            showRecoverBanner: false,
            offers: []
        };
    }
    componentDidMount() {
        this.toggleCollapseListenerID = this.props.toggleCollapseNotifier?.subscribe(() => this.toggleBanner()) ?? 0;
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(this.marketingBannersChanged);
    }
    componentWillUnmount() {
        this.toggleCollapseListenerID && this.props.toggleCollapseNotifier?.unsubscribeByID(this.toggleCollapseListenerID);
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribe(this.marketingBannersChanged);
    }
    render() {
        let classes = (0, classnames_1.default)("footer", "collapsible", this.state.collapsed ? "collapsed" : "expanded", this.props.className, this.state.showRecoverBanner ? "recoverNotice" : "");
        let actions = this.renderActions();
        if (!actions && !this.state.offers.length) {
            return null;
        }
        return React.createElement("div", { className: classes },
            this.renderHeader(actions),
            !this.state.collapsed && this.renderBanner());
    }
    renderActions() {
        const tabAttributes = {
            className: "tab actions",
            onClick: (e) => e.stopPropagation()
        };
        let showMyProducts = session_1.session.hasNonSubscriptionProducts();
        switch (this.props.parentView) {
            case types_2.eMainViewType.subscription:
                return React.createElement("div", { ...tabAttributes },
                    React.createElement("label", { className: "title" },
                        translation_1.translation.SUBSCRIPTION__FIND_FOOTER_TEXT,
                        ":"),
                    "\u00A0\u00A0\u00A0",
                    React.createElement("span", { className: "links" },
                        showMyProducts && React.createElement(internalLink_1.InternalLink, { className: "other", view: common_2.MAIN_VIEWS.products, description: translation_1.translation.SUBSCRIPTION__MY_PRODUCTS_INTERNAL_LINK, navParams: { group: types_1.eProductsGroupType.myProducts, filterPreset: types_1.eProductsGroupType.myProducts } }),
                        React.createElement(internalLink_1.InternalLink, { className: "other", view: common_2.MAIN_VIEWS.products, description: translation_1.translation.SUBSCRIPTION__ALL_PRODUCTS_INTERNAL_LINK, navParams: { group: types_1.eProductsGroupType.allProducts, filterPreset: types_1.eProductsGroupType.allProducts } }),
                        React.createElement(internalLink_1.InternalLink, { description: translation_1.translation.SUBSCRIPTION__APPLICATIONS_INTERNAL_LINK, view: common_2.MAIN_VIEWS.products, navParams: { group: types_1.eProductsGroupType.allProducts, filterPreset: types_1.eProductsGroupType.applications } }),
                        React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.SUBSCRIPTION__LEGACY_VERSIONS_EXTERNAL_LINK, uri: wavesData_1.wavesData.subscriptionLegacyInstaller }),
                        React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION__SAMPLE_LIBRARIES_LINK, uri: wavesData_1.wavesData.downloadSamplesCreativeAccess })));
            case types_2.eMainViewType.products:
                if (session_1.session.currentlyLoggedIn) {
                    return React.createElement("div", { ...tabAttributes },
                        React.createElement("label", { className: "title" },
                            translation_1.translation.SUBSCRIPTION__FIND_FOOTER_TEXT,
                            ":"),
                        "\u00A0\u00A0\u00A0",
                        React.createElement("span", { className: "links" },
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION__LEGACY_VERSIONS_EXTERNAL_LINK, uri: wavesData_1.wavesData.installProductsLegacyInstaller }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION__SAMPLE_LIBRARIES_LINK, uri: wavesData_1.wavesData.downloadSamplesInstallProducts })));
                }
                else {
                    return React.createElement("div", { ...tabAttributes },
                        React.createElement("label", { className: "title" },
                            translation_1.translation.PRODUCTS__EMPTY_VIEW__YOU_MAY_WANT_TO,
                            ":"),
                        React.createElement("span", { className: "otherActions" },
                            React.createElement("a", { onClick: e => this.onSelectOffLineInstallClick(e), href: "#" }, translation_1.translation.PRODUCTS__OFFLINE__INSTALL_FROM_AN_OFFLINE_INSTALLER_TITLE),
                            React.createElement(internalLink_1.InternalLink, { description: translation_1.translation.PRODUCTS__EMPTY_VIEW__VIEW_LOCAL_LICENSES, view: common_2.MAIN_VIEWS.licenses }),
                            React.createElement(internalLink_1.InternalLink, { description: translation_1.translation.SETTINGS__UNINSTALL_TITLE, view: common_2.MAIN_VIEWS.settings })));
                }
            case types_2.eMainViewType.licenses:
                return React.createElement("div", { className: "tab actions", tabIndex: common_1.TAB_INDEX_AUTO, role: "button", onKeyUp: e => this.onKeyUp(e) },
                    React.createElement("span", { className: "links" },
                        this.props.recoverNotice && React.createElement("span", { className: "learn" }, translation_1.translation.DEVICES__RECOVER_FOOTER_TITLE),
                        React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.DEVICES__RECOVER_CONTACT_SUPPORT, uri: wavesData_1.wavesData.licenseRecoveryContactUs })));
            case types_2.eMainViewType.offline:
                let createAction = null;
                if (this.props.installingFromOffline) {
                    createAction = React.createElement("button", { className: "nondescript", onClick: e => this.props.onCreateInstallerClick(e) }, translation_1.translation.PRODUCTS__OFFLINE__CREATE_AN_OFFLINE_INSTALLER_TITLE);
                }
                return React.createElement("div", { ...tabAttributes },
                    createAction,
                    React.createElement("button", { className: "nondescript", onClick: e => this.onSelectOffLineInstallClick(e) }, translation_1.translation.PRODUCTS__OFFLINE__INSTALLING_FROM_OFFLINE_TITLE));
        }
        return null;
    }
    renderHeader(actions) {
        let recoverNotice = this.props.recoverNotice;
        let showOffers = this.state.offers.length > 0;
        let showToggle = recoverNotice || showOffers;
        let openCloseToggle = this.renderOpenCloseToggle();
        return React.createElement("div", { className: `tabs ${this.state.showRecoverBanner ? "recoverNotice" : ""}`, onClick: () => recoverNotice && this.toggleBanner() },
            actions,
            showOffers && React.createElement("div", { className: "tab offer", tabIndex: common_1.TAB_INDEX_AUTO, role: "button", onClick: e => this.onOfferClick(e), onKeyUp: e => this.onKeyUp(e) },
                React.createElement("label", { className: "text" }, translation_1.translation.PRODUCTS__FOOTER__MY_OFFERS__TITLE),
                React.createElement(offersBadge_1.default, { offers: this.state.offers.length })),
            showToggle && openCloseToggle);
    }
    renderOpenCloseToggle() {
        let showOffers = this.state.offers.length > 0;
        let showMoreLessTitle = this.state.collapsed ? translation_1.translation.GENERAL__MORE_TITLE__ACCESSIBILITY : translation_1.translation.GENERAL__LESS_TITLE__ACCESSIBILITY;
        return React.createElement("div", { className: `toggle ${showOffers ? "" : "recoverNotice"}`, onClick: (e) => this.onOfferClick(e) },
            React.createElement(openCloseToggle_1.default, { open: !this.state.collapsed, classes: `expand`, accessibility: {
                    label: (0, utils_1.stringFormat)(translation_1.translation.GENERAL__SHOW_MORE_LESS_TITLE__ACCESSIBILITY, showOffers ? translation_1.translation.PRODUCTS__FOOTER__MY_OFFERS__TITLE : "", showMoreLessTitle)
                } }));
    }
    renderBanner() {
        let recoverNotice = this.state.showRecoverBanner;
        let showOffers = !recoverNotice && this.state.offers.length > 0;
        return !this.state.collapsed && React.createElement("div", { className: `content ${recoverNotice ? "recoverNotice" : ""}` },
            showOffers &&
                React.createElement(offersFooterContent_1.default, { offers: this.state.offers }),
            recoverNotice && React.createElement("div", null,
                translation_1.translation.DEVICES__RECOVER_FOOTER_TEXT_BEGINNING,
                React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.DEVICES__RECOVER_FOOTER_LINK, uri: wavesData_1.wavesData.licenseRecoveryLearnHowToFind }),
                translation_1.translation.DEVICES__RECOVER_FOOTER_TEXT_END));
    }
    toggleBanner(showRecoverBanner) {
        this.setState({
            ...this.state,
            collapsed: !this.state.collapsed,
            showRecoverBanner: showRecoverBanner ?? this.props.recoverNotice ?? false
        });
    }
    async marketingBannersChanged() {
        let offers = personalizedBannerService_1.personalizedBannerService.getPersonaBanners()?.offers;
        this.setState({
            offers: offers ?? this.state.offers
        });
    }
    onOfferClick(e) {
        this.toggleBanner(this.state.offers.length === 0);
        e.stopPropagation();
    }
    onKeyUp(e) {
        if (e.key === keyNames_1.keyNames.enter || e.key === keyNames_1.keyNames.space) {
            this.toggleBanner();
        }
    }
    async onSelectOffLineInstallClick(_) {
        await offlineInstallerService_1.offlineInstallerService.browse();
    }
}
exports.ActionFooter = ActionFooter;
__decorate([
    decorators_1.bind
], ActionFooter.prototype, "marketingBannersChanged", null);
__decorate([
    componentDecorators_1.stopEvent
], ActionFooter.prototype, "onOfferClick", null);
__decorate([
    componentDecorators_1.stopEvent
], ActionFooter.prototype, "onKeyUp", null);
__decorate([
    componentDecorators_1.stopEvent
], ActionFooter.prototype, "onSelectOffLineInstallClick", null);
