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
exports.Illugen = void 0;
const React = __importStar(require("react"));
const lodash_1 = require("lodash");
const common_1 = require("../main/common");
const header_1 = require("../shared/controls/header");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const session_1 = require("../../session/session");
const translation_1 = require("../../services/translation/translation");
const componentDecorators_1 = require("../shared/componentDecorators");
const decorators_1 = require("../../services/decorators/decorators");
const types_1 = require("../shared/types");
const types_2 = require("../../services/centralProcesses/types");
const userSettings_1 = require("../../services/configuration/user/userSettings");
const utils_1 = require("../../services/utils");
const common_2 = require("../../session/common");
const logger_1 = require("../../services/log/logger");
const uiHelpers_1 = require("../shared/uiHelpers");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const externalLink_1 = require("../shared/links/externalLink");
const navigationContext_1 = require("../contexts/navigationContext");
const specialProduct_1 = require("../products/online/shared/specialProduct");
const openExternal_1 = require("../../services/externalProcess/openExternal");
const common_3 = require("../products/common");
const scrollbar_1 = __importDefault(require("../shared/controls/scrollbar"));
const loginButton_1 = __importDefault(require("../shared/controls/loginButton"));
const createAccountLink_1 = __importDefault(require("../shared/controls/createAccountLink"));
const actionButton_1 = __importDefault(require("../shared/controls/actionButton"));
const smartActions_1 = __importDefault(require("../smartActions/smartActions"));
const tryIllugen_1 = __importDefault(require("./components/tryIllugen"));
const PLAN_NAME_REGEX = /^illugen[^a-zA-Z0-9]+/i;
class Illugen extends React.Component {
    constructor(props) {
        super(props);
        this.headlineID = (0, lodash_1.uniqueId)("lblHeadline");
        this.taglineID = (0, lodash_1.uniqueId)("lblTagline");
        this.dynamicTextID = (0, lodash_1.uniqueId)("lblDynamicText");
        this.installID = (0, lodash_1.uniqueId)("btnInstallIllugen");
        this.subscribeID = (0, lodash_1.uniqueId)("btnSubscribe");
        this.buyCreditsID = (0, lodash_1.uniqueId)("btnBuyCredits");
        this.state = { action: eActionState.login };
        this.dynamicTextMap = new Map([
            [eActionState.subscribe, React.createElement(React.Fragment, null,
                    React.createElement("span", { className: "emphasized" }, translation_1.translation.ILLUGEN__NO_SUBSCRIPTION__TAGLINE_1),
                    translation_1.translation.ILLUGEN__NO_SUBSCRIPTION__TAGLINE_2)],
            [eActionState.install, React.createElement(React.Fragment, null,
                    React.createElement("span", { className: "emphasized" }, translation_1.translation.ILLUGEN__HAS_SUBSCRIPTION__TAGLINE_1),
                    translation_1.translation.ILLUGEN__HAS_SUBSCRIPTION__TAGLINE_2)],
            [eActionState.buyCredits, React.createElement(React.Fragment, null,
                    React.createElement("span", { className: "emphasized" }, translation_1.translation.ILLUGEN__HAS_SUBSCRIPTION__TAGLINE_1),
                    translation_1.translation.ILLUGEN__HAS_SUBSCRIPTION__TAGLINE_2)],
        ]);
    }
    async componentDidMount() {
        session_1.session.onSessionDataChange.subscribe(this.onSessionDataChange);
        await this.updateStateBySession();
    }
    componentWillUnmount() {
        session_1.session.onSessionDataChange.unsubscribe(this.onSessionDataChange);
    }
    render() {
        let headline = this.renderHeadline();
        let tagline = this.renderTagline();
        let addendum = null;
        let ctas = [];
        let action = this.state.action;
        switch (action) {
            case eActionState.login:
                ctas.push(this.renderDynamicText((0, utils_1.stringFormat)(translation_1.translation.ILLUGEN__LOGIN__TAGLINE)), React.createElement(loginButton_1.default, { className: "large hotspotItem", autofocus: true, accessibility: { ariaDescribedBy: this.taglineID }, "data-automation-role": this.getDataAutomationRule("loginButton") }), React.createElement(createAccountLink_1.default, null));
                break;
            case eActionState.subscribe:
                addendum = this.renderAddendum();
                ctas.push(this.renderDynamicText(), this.renderSubscribeButton(), this.renderInstallAnywayButton());
                break;
            case eActionState.install:
                ctas.push(this.renderDynamicText(), this.renderInstallButton(false), this.renderBuyMoreCreditsButton(true));
                break;
            case eActionState.update:
                ctas.push(this.renderDynamicText(), this.renderInstallButton(true), this.renderBuyMoreCreditsButton(true));
                break;
            case eActionState.buyCredits:
                ctas.push(this.renderDynamicText(), this.renderBuyMoreCreditsButton(), this.renderInstallButton(false, true));
                break;
        }
        return React.createElement("div", { className: `${(0, common_1.getViewClassName)(common_1.MAIN_VIEWS.illugen)} drawerShown hotspotContainer`, "data-tour-id": common_1.MAIN_VIEWS.illugen.tourID },
            React.createElement(header_1.Header, { title: common_1.MAIN_VIEWS.illugen.text }),
            React.createElement(scrollbar_1.default, null,
                React.createElement(smartActions_1.default, { headline: headline, tagline: tagline, addendum: addendum, imageUri: `illugen/illugen.svg` }, ...ctas),
                this.renderProduct()));
    }
    renderHeadline() {
        return React.createElement("label", { className: "headline", id: this.headlineID }, translation_1.translation.ILLUGEN__WELCOME__HEADER);
    }
    renderTagline() {
        return React.createElement("span", { className: "tagline" },
            React.createElement("span", { id: this.taglineID }, translation_1.translation.ILLUGEN__GENERAL__TAGLINE_1),
            React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.ILLUGEN__LEARN_MORE__LINK, uri: wavesData_1.wavesData.illugenLearnMore, hotspotItem: true, accessibility: { label: (0, utils_1.stringFormat)("%s %s", translation_1.translation.ILLUGEN__GENERAL__TAGLINE_1, translation_1.translation.ILLUGEN__LEARN_MORE__LINK) } }));
    }
    renderDynamicText(text) {
        text ||= this.dynamicTextMap.get(this.state.action);
        return React.createElement("label", { className: "dynamicText", id: this.dynamicTextID }, text);
    }
    renderAddendum() {
        return React.createElement(React.Fragment, null,
            React.createElement(tryIllugen_1.default, { key: "tryIllugen" }));
    }
    renderActionButton(key, caption, id, onAction, automationRole) {
        return React.createElement(actionButton_1.default, { key: key, classNames: "large", caption: caption, id: id, "aria-labelledby": (0, utils_1.stringFormat)("%s %s", this.dynamicTextID, id), onAction: onAction, "data-automation-role": this.getDataAutomationRule(automationRole), requiresNetworkStatus: types_1.NETWORK_STATUS_ONLINE });
    }
    renderNondescriptButton(key, caption, onAction, automationRole) {
        return React.createElement(actionButton_1.default, { key: key, classNames: "nondescript", "aria-label": caption, caption: caption, onAction: onAction, "data-automation-role": this.getDataAutomationRule(automationRole), requiresNetworkStatus: types_1.NETWORK_STATUS_ONLINE });
    }
    renderSubscribeButton() {
        return this.renderActionButton("subscribe", translation_1.translation.ILLUGEN__SUBSCRIBE_NOW__BUTTON, this.subscribeID, e => this.onSubscribeClick(e), "subscribeToIllugenButton");
    }
    renderInstallButton(update, nondescript) {
        const key = update ? "install" : "update";
        const caption = update ? translation_1.translation.ILLUGEN__UPDATE__BUTTON : translation_1.translation.ILLUGEN__INSTALL__BUTTON;
        const onAction = (e) => this.onInstallClick(e);
        const automationRole = update ? "updateIllugenButton" : "installIllugenButton";
        if (nondescript) {
            return this.renderNondescriptButton(key, caption, onAction, automationRole);
        }
        else {
            return this.renderActionButton(key, caption, this.buyCreditsID, onAction, automationRole);
        }
    }
    renderInstallAnywayButton() {
        return this.renderNondescriptButton("installAnyway", translation_1.translation.ILLUGEN__INSTALL_ANYWAY__LINK, e => this.onInstallClick(e), "installAnywayButton");
    }
    renderBuyMoreCreditsButton(nondescript) {
        const key = "buyMoreCredits";
        const caption = translation_1.translation.ILLUGEN__PRODUCT_BUY_MORE__LINK;
        const onAction = (e) => this.onBuyMoreCreditsClick(e);
        const automationRole = "buyMoreCreditsButton";
        if (nondescript) {
            return this.renderNondescriptButton(key, caption, onAction, automationRole);
        }
        else {
            return this.renderActionButton(key, caption, this.buyCreditsID, onAction, automationRole);
        }
    }
    renderProduct() {
        if (!session_1.session.currentUserDetails?.hasWscSubscription) {
            return null;
        }
        const key = "ILLUGEN";
        const planName = session_1.session.currentUserDetails?.wscPlanName?.replace(PLAN_NAME_REGEX, "") || "";
        const creditsLeft = session_1.session.currentUserDetails?.numberOfWscCredits || 0;
        const renewsAt = session_1.session.currentUserDetails?.wscPlanExpirationDate;
        return React.createElement("div", { className: "illugenProduct" },
            React.createElement("ul", { className: `list productsList focusListContainer`, role: "table" },
                React.createElement("li", { key: key, className: "focusListItemContainer" },
                    React.createElement(specialProduct_1.SpecialProduct, { name: translation_1.translation.ILLUGEN__PRODUCT__NAME, dataAttribute: key, hasImageFileName: true, imageFileName: "illugen" },
                        React.createElement("div", { className: "status" },
                            React.createElement("div", { className: "total" }, planName),
                            React.createElement("div", { className: "validity" }, renewsAt ? (0, utils_1.stringFormat)(translation_1.translation.ILLUGEN__PRODUCT_RENEW_DATE, new Date(renewsAt).toLocaleDateString()) : ""),
                            React.createElement("div", { className: "balance" },
                                translation_1.translation.ILLUGEN__PRODUCT_CREDIT_BALANCE,
                                React.createElement("span", { className: "figure" },
                                    React.createElement("span", { className: "number" }, creditsLeft),
                                    translation_1.translation.ILLUGEN__PRODUCT_CREDITS)))))));
    }
    async getActionState() {
        let result = eActionState.login;
        if (!session_1.session.currentlyLoggedIn) {
            return result;
        }
        if (this.hasSubscriptionLicense()) {
            let product = this.getIllugenProduct();
            if (product?.isInstalled) {
                if ((0, common_3.doesProductHasBinaryUpdate)(product)) {
                    result = eActionState.update;
                }
                else {
                    result = eActionState.buyCredits;
                }
            }
            else {
                result = eActionState.install;
            }
        }
        else {
            result = eActionState.subscribe;
        }
        return result;
    }
    hasSubscriptionLicense() {
        return !!session_1.session.currentUserDetails?.hasWscSubscription;
    }
    async onSessionDataChange(_) {
        await this.updateStateBySession();
    }
    async updateStateBySession() {
        let action = await this.getActionState();
        this.setState({ ...this.state, action: action });
    }
    getDataAutomationRule(action) {
        return `${common_1.MAIN_VIEWS.illugen.key}${action}`;
    }
    async onSubscribeClick(_) {
        await openExternal_1.openExternal.open(wavesData_1.wavesData.illugenSubscribeNow);
    }
    async onBuyMoreCreditsClick(_) {
        await openExternal_1.openExternal.open(wavesData_1.wavesData.illugenBuyMore);
    }
    async onInstallClick(_) {
        await this.installIllugen();
    }
    async installIllugen() {
        let illugen = this.getIllugenProduct();
        if (!illugen) {
            logger_1.logger.warn(`${this.constructor.name}::installIllugen was called but no product matched for Illugen`);
            return;
        }
        let products = [illugen];
        if (!await (0, uiHelpers_1.validateOSWithDialog)(products)) {
            logger_1.logger.warn(`${this.constructor.name}::installIllugen incompatible OS`);
            return;
        }
        await session_1.session.install({
            processSource: types_2.eCentralProcessSource.illugen,
            products,
            licenses: [],
            shouldActivateLicenses: false,
            source: common_2.CLOUD_DEVICE, target: session_1.session.mainDevice,
            instrumentDataFolder: userSettings_1.userSettings.installation.instrumentsDataFolder,
        });
    }
    getIllugenProduct() {
        let versionID = centralSettings_1.centralSettings.illugenVersionID;
        return session_1.session.getProductCollection().find(p => p.serverVersion.versionID === versionID);
    }
}
exports.Illugen = Illugen;
Illugen.contextType = navigationContext_1.NavigationContext;
__decorate([
    decorators_1.bind
], Illugen.prototype, "onSessionDataChange", null);
__decorate([
    componentDecorators_1.stopEvent
], Illugen.prototype, "onSubscribeClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Illugen.prototype, "onBuyMoreCreditsClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Illugen.prototype, "onInstallClick", null);
var eActionState;
(function (eActionState) {
    eActionState[eActionState["login"] = 0] = "login";
    eActionState[eActionState["subscribe"] = 1] = "subscribe";
    eActionState[eActionState["install"] = 2] = "install";
    eActionState[eActionState["update"] = 3] = "update";
    eActionState[eActionState["buyCredits"] = 4] = "buyCredits";
})(eActionState || (eActionState = {}));
