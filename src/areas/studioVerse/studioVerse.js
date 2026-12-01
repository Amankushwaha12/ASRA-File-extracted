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
exports.StudioVerse = void 0;
const React = __importStar(require("react"));
const lodash_1 = require("lodash");
const common_1 = require("../main/common");
const header_1 = require("../shared/controls/header");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const session_1 = require("../../session/session");
const common_2 = require("../shared/drawer/common");
const translation_1 = require("../../services/translation/translation");
const componentDecorators_1 = require("../shared/componentDecorators");
const subscriptionBrowsableCollection_1 = require("../subscription/shared/subscriptionBrowsableCollection");
const decorators_1 = require("../../services/decorators/decorators");
const types_1 = require("../shared/types");
const dialogService_1 = require("../../services/dialog/dialogService");
const types_2 = require("../../services/dialog/types");
const types_3 = require("../../services/configuration/user/types");
const types_4 = require("../../services/centralProcesses/types");
const userSettings_1 = require("../../services/configuration/user/userSettings");
const utils_1 = require("../../services/utils");
const common_3 = require("../../session/common");
const logger_1 = require("../../services/log/logger");
const uiHelpers_1 = require("../shared/uiHelpers");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const externalLink_1 = require("../shared/links/externalLink");
const common_4 = require("../products/common");
const actionFooter_1 = require("../footer/actionFooter");
const types_5 = require("../main/types");
const navigationContext_1 = require("../contexts/navigationContext");
const common_5 = require("./common");
const personalizedBannerService_1 = require("../../services/marketing/personalizedBannerService");
const scrollbar_1 = __importDefault(require("../shared/controls/scrollbar"));
const bannerDrawer_1 = __importDefault(require("../shared/drawer/bannerDrawer"));
const systemRequirements_1 = __importDefault(require("../subscription/components/systemRequirements"));
const startFree_1 = __importDefault(require("./components/startFree"));
const loginButton_1 = __importDefault(require("../shared/controls/loginButton"));
const createAccountLink_1 = __importDefault(require("../shared/controls/createAccountLink"));
const actionButton_1 = __importDefault(require("../shared/controls/actionButton"));
const smartActions_1 = __importDefault(require("../smartActions/smartActions"));
const classnames_1 = __importDefault(require("classnames"));
class StudioVerse extends React.Component {
    constructor(props) {
        super(props);
        this.subscriptionCollection = new subscriptionBrowsableCollection_1.SubscriptionBrowsableCollection();
        this.headlineID = (0, lodash_1.uniqueId)("lblHeadline");
        this.taglineID = (0, lodash_1.uniqueId)("lblTagline");
        this.dynamicTextID = (0, lodash_1.uniqueId)("lblDynamicText");
        this.installAllPluginsID = (0, lodash_1.uniqueId)("btnInstallAllPlugins");
        this.installStudioVerseID = (0, lodash_1.uniqueId)("btninstallStudioVerse");
        this.state = {
            action: eActionState.login, hasSBSLicense: false,
            oldStudioVerse: false,
            studioVerseMarketingLinkLarge: ""
        };
        this.dynamicTextMaps = [
            new Map([
                [eActionState.noStudioVerseNoPlugins, translation_1.translation.STUDIOVERSE__NO_STUDIOVERSE_NO_PLUGINS__TAGLINE],
                [eActionState.studioVerseNoPlugins, translation_1.translation.STUDIOVERSE__STUDIOVERSE_NO_PLUGINS__TAGLINE],
                [eActionState.oldStudioVerseNoPlugins, translation_1.translation.STUDIOVERSE__OLD_STUDIOVERSE_NO_PLUGINS__TAGLINE],
                [eActionState.noStudioVerseSomePlugins, translation_1.translation.STUDIOVERSE__NO_STUDIOVERSE_SOME_PLUGINS__TAGLINE],
                [eActionState.studioVerseSomePlugins, translation_1.translation.STUDIOVERSE__STUDIOVERSE_SOME_PLUGINS__TAGLINE],
                [eActionState.noStudioVerseAllPlugins, translation_1.translation.STUDIOVERSE__NO_STUDIOVERSE_ALL_PLUGINS__TAGLINE],
                [eActionState.studioVerseAllPlugins, translation_1.translation.STUDIOVERSE__STUDIOVERSE_ALL_PLUGINS__TAGLINE],
                [eActionState.partialStudioVerseSomePlugins, translation_1.translation.STUDIOVERSE__PARTIAL_STUDIOVERSE_SOME_PLUGINS__TAGLINE],
            ]),
            new Map([
                [eActionState.noStudioVerseNoPlugins, translation_1.translation.STUDIOVERSE__NO_STUDIOVERSE_SBS_FOUND_NO_PLUGINS__TAGLINE],
                [eActionState.studioVerseNoPlugins, translation_1.translation.STUDIOVERSE__STUDIOVERSE_SBS_FOUND_NO_PLUGINS__TAGLINE],
                [eActionState.oldStudioVerseNoPlugins, translation_1.translation.STUDIOVERSE__OLD_STUDIOVERSE_SBS_FOUND_NO_PLUGINS__TAGLINE],
                [eActionState.noStudioVerseSomePlugins, translation_1.translation.STUDIOVERSE__NO_STUDIOVERSE_SBS_FOUND_SOME_PLUGINS__TAGLINE],
                [eActionState.studioVerseSomePlugins, translation_1.translation.STUDIOVERSE__STUDIOVERSE_SBS_FOUND_SOME_PLUGINS__TAGLINE],
                [eActionState.noStudioVerseAllPlugins, translation_1.translation.STUDIOVERSE__NO_STUDIOVERSE_SBS_FOUND_ALL_PLUGINS__TAGLINE],
                [eActionState.studioVerseAllPlugins, translation_1.translation.STUDIOVERSE__STUDIOVERSE_SBS_FOUND_ALL_PLUGINS__TAGLINE],
                [eActionState.partialStudioVerseSomePlugins, translation_1.translation.STUDIOVERSE__NO_STUDIOVERSE_SBS_FOUND_ALL_PLUGINS__TAGLINE]
            ])
        ];
    }
    async componentDidMount() {
        session_1.session.onSessionDataChange.subscribe(this.onSessionDataChange);
        await this.updateStateBySession();
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(this.marketingBannersChanged);
    }
    componentWillUnmount() {
        session_1.session.onSessionDataChange.unsubscribe(this.onSessionDataChange);
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribe(this.marketingBannersChanged);
    }
    render() {
        let iconName = "central";
        let headline = this.renderHeadline();
        let tagline = this.renderTagline();
        let addendum = null;
        let ctas = [];
        let action = this.state.action;
        let ctaCaption = this.state.oldStudioVerse ? translation_1.translation.STUDIOVERSE__UPDATE_STUDIOVERSE__BUTTON : "";
        switch (action) {
            case eActionState.login:
                ctas.push(this.renderDynamicText((0, utils_1.stringFormat)(translation_1.translation.STUDIOVERSE__LOGIN__TAGLINE)), React.createElement(loginButton_1.default, { className: "large hotspotItem", autofocus: true, accessibility: { ariaDescribedBy: this.taglineID }, "data-automation-role": this.getDataAutomationRule("loginButton") }), React.createElement(createAccountLink_1.default, null));
                break;
            case eActionState.noStudioVerseNoPlugins:
            case eActionState.studioVerseNoPlugins:
                iconName = "download";
                addendum = this.renderAddendum();
                ctaCaption = (this.state.hasSBSLicense)
                    ? translation_1.translation.STUDIOVERSE__INSTALL_ALL_PLUGINS__BUTTON
                    : translation_1.translation.STUDIOVERSE__INSTALL_DEMO__BUTTON;
                ctas.push(this.renderDynamicText(), this.renderInstallAllPluginsButton(ctaCaption, !this.state.hasSBSLicense), this.renderCheckWCAButton(translation_1.translation.STUDIOVERSE__CHECK_WCA_STATUS__BUTTON));
                break;
            case eActionState.noStudioVerseSomePlugins:
            case eActionState.noStudioVerseOldPlugins:
            case eActionState.studioVerseSomePlugins:
            case eActionState.studioVerseOldPlugins:
            case eActionState.oldStudioVerseNoPlugins:
            case eActionState.partialStudioVerseSomePlugins:
                iconName = "download";
                addendum = this.renderAddendum();
                ctas.push(this.renderDynamicText(), this.renderInstallAllPluginsButton((this.state.hasSBSLicense)
                    ? translation_1.translation.STUDIOVERSE__INSTALL_ALL_PLUGINS__BUTTON
                    : translation_1.translation.STUDIOVERSE__DEMO_ALL__BUTTON, !this.state.hasSBSLicense), ([eActionState.studioVerseSomePlugins, eActionState.studioVerseOldPlugins].includes(action))
                    ? this.renderCheckWCAButton(translation_1.translation.STUDIOVERSE__CHECK_WCA_STATUS__BUTTON)
                    : this.renderInstallStudioVerseAction(ctaCaption || translation_1.translation.STUDIOVERSE__INSTALL_JUST_STUDIOVERSE__BUTTON, true));
                break;
            case eActionState.noStudioVerseAllPlugins:
                iconName = "download";
                addendum = this.renderAddendum();
                ctas.push(this.renderDynamicText(), this.renderInstallStudioVerseAction(ctaCaption || translation_1.translation.STUDIOVERSE__INSTALL_STUDIOVERSE__BUTTON), !this.state.hasSBSLicense && this.renderCheckWCAButton(translation_1.translation.STUDIOVERSE__CHECK_WCA_STATUS__BUTTON));
                break;
            case eActionState.studioVerseAllPlugins:
            default:
                ctas.push(this.renderDynamicText(), (this.state.hasSBSLicense)
                    ? this.renderMoreInfoAction()
                    : this.renderCheckWCAButton(translation_1.translation.STUDIOVERSE__CHECK_WCA_STATUS__BUTTON));
                iconName = "good";
                break;
        }
        return React.createElement("div", { className: `${(0, common_1.getViewClassName)(common_1.MAIN_VIEWS.studioVerse)} drawerShown hotspotContainer`, "data-tour-id": common_1.MAIN_VIEWS.studioVerse.tourID },
            React.createElement(header_1.Header, { title: common_1.MAIN_VIEWS.studioVerse.text }),
            React.createElement(scrollbar_1.default, null,
                React.createElement(smartActions_1.default, { headline: headline, tagline: tagline, imageUri: `creativeAccess/${iconName}.svg`, addendum: addendum }, ...ctas)),
            React.createElement(bannerDrawer_1.default, { specialsUri: this.state.studioVerseMarketingLinkLarge, marketingBannerType: common_2.eMarketingBannerType.large }),
            React.createElement(actionFooter_1.ActionFooter, { parentView: types_5.eMainViewType.studioVerse }));
    }
    renderHeadline() {
        return React.createElement("label", { className: "headline", id: this.headlineID }, translation_1.translation.STUDIOVERSE__WELCOME__HEADER);
    }
    renderTagline() {
        return React.createElement("span", { className: "tagline" },
            React.createElement("span", { id: this.taglineID }, translation_1.translation.STUDIOVERSE__GENERAL__TAGLINE_1),
            React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.STUDIOVERSE__LEARN_MORE__LINK, uri: wavesData_1.wavesData.studioVerseLearnMore, hotspotItem: true, accessibility: { label: (0, utils_1.stringFormat)("%s %s", translation_1.translation.STUDIOVERSE__GENERAL__TAGLINE_1, translation_1.translation.STUDIOVERSE__LEARN_MORE__LINK) } }),
            translation_1.translation.STUDIOVERSE__GENERAL__TAGLINE_2);
    }
    renderDynamicText(text) {
        text ||= this.dynamicTextMaps[this.state.hasSBSLicense ? 1 : 0].get(this.state.action);
        return React.createElement("label", { className: "dynamicText", id: this.dynamicTextID }, text);
    }
    renderAddendum() {
        return React.createElement(React.Fragment, null,
            React.createElement(systemRequirements_1.default, { key: "systemRequirements", systemRequirementsUrl: wavesData_1.wavesData.studioVerseSystemRequirements, supportedDAWSUrl: wavesData_1.wavesData.studioVerseSupportedDaws }),
            React.createElement(startFree_1.default, { key: "startFree" }));
    }
    renderInstallAllPluginsButton(caption, demo = true) {
        return React.createElement(actionButton_1.default, { key: (demo) ? "demo" : "installAll", classNames: "large", caption: caption, id: this.installAllPluginsID, "aria-labelledby": (0, utils_1.stringFormat)("%s %s", this.dynamicTextID, this.installAllPluginsID), onAction: e => (demo) ? this.onDemoNowClick(e) : this.onInstallAllPluginsClick(e), "data-automation-role": this.getDataAutomationRule((demo) ? "installDemoButton" : "installAllPluginsButton"), requiresNetworkStatus: types_1.NETWORK_STATUS_ONLINE });
    }
    renderCheckWCAButton(caption) {
        const classes = (0, classnames_1.default)("nondescript", { "disabled": (0, common_1.isMainViewInactive)(common_1.MAIN_VIEWS[types_5.eMainViewType.subscription], this.props.externalRequestMode, false) });
        return React.createElement(actionButton_1.default, { key: "checkWCA", classNames: classes, "aria-label": caption, caption: caption, onAction: e => this.onCheckWCAClick(e), "data-automation-role": this.getDataAutomationRule("checkWCAButton"), requiresNetworkStatus: types_1.NETWORK_STATUS_ALL });
    }
    renderInstallStudioVerseAction(caption, secondary) {
        return React.createElement(actionButton_1.default, { key: "studioVerse", classNames: (secondary) ? "nondescript" : "large", caption: caption, id: this.installStudioVerseID, "aria-labelledby": (0, utils_1.stringFormat)("%s %s", this.dynamicTextID, this.installStudioVerseID), onAction: e => this.onInstallStudioVerseClick(e), "data-automation-role": this.getDataAutomationRule("installStudioVerseButton"), requiresNetworkStatus: types_1.NETWORK_STATUS_ONLINE });
    }
    async getActionState() {
        let action = eActionState.login;
        if (!session_1.session.currentlyLoggedIn) {
            return { action, oldStudioVerse: false };
        }
        let allPluginsInstalled = false;
        let somePluginsInstalled = false;
        let oldPluginsInstalled = false;
        let { current: studioVerse, old: oldStudioVerse } = await this.getStudioVerseProducts();
        let studioVerseInstalled = studioVerse.length > 0 && studioVerse.every((product) => product?.isInstalled);
        let studioVersePartiallyInstalled = !studioVerseInstalled && studioVerse.some((product) => product?.isInstalled);
        let oldStudioVerseInstalled = oldStudioVerse.some((product) => product?.isInstalled);
        let allStudioVersePlugins = [...studioVerse, ...oldStudioVerse];
        let otherPluginsInstalled = (p) => !p.isApplication && !p.isBundle && !p.isSampleLibrary && p.isInstalled && p.canBeInstalled
            && allStudioVersePlugins.every((svp) => p.name !== svp?.name);
        if (this.subscriptionCollection.metadata.installedPercentage === 100) {
            allPluginsInstalled = true;
            somePluginsInstalled = true;
            if (session_1.session.getProductCollection().filter(otherPluginsInstalled).every(p => p.majorVersion < centralSettings_1.centralSettings.maxReleasedVersion || (0, common_4.doesProductHasBinaryUpdate)(p))) {
                oldPluginsInstalled = true;
            }
        }
        else if (session_1.session.getProductCollection().some(otherPluginsInstalled)) {
            somePluginsInstalled = true;
        }
        if (studioVerseInstalled && studioVerse.length > 0 && studioVerse.some((product) => (0, common_4.doesProductHasBinaryUpdate)(product))) {
            studioVerseInstalled = false;
            oldStudioVerseInstalled = true;
            logger_1.logger.verbose(`${this.constructor.name}::getActionState StudioVerse is installed but has update.`);
        }
        if (studioVerseInstalled) {
            if (allPluginsInstalled) {
                if (oldPluginsInstalled) {
                    action = eActionState.studioVerseOldPlugins;
                }
                else {
                    action = eActionState.studioVerseAllPlugins;
                }
            }
            else if (somePluginsInstalled) {
                action = eActionState.studioVerseSomePlugins;
            }
            else {
                action = eActionState.studioVerseNoPlugins;
            }
        }
        else {
            if (allPluginsInstalled) {
                if (oldPluginsInstalled) {
                    action = eActionState.noStudioVerseOldPlugins;
                }
                else {
                    action = eActionState.noStudioVerseAllPlugins;
                }
            }
            else if (somePluginsInstalled) {
                action = (studioVersePartiallyInstalled && !this.state.hasSBSLicense)
                    ? eActionState.partialStudioVerseSomePlugins
                    : eActionState.noStudioVerseSomePlugins;
            }
            else if (oldStudioVerseInstalled) {
                action = eActionState.oldStudioVerseNoPlugins;
            }
            else {
                action = eActionState.noStudioVerseNoPlugins;
            }
        }
        return { action, oldStudioVerse: oldStudioVerseInstalled };
    }
    hasSubscriptionLicense() {
        return this.subscriptionCollection.getSubscriptions().length > 0;
    }
    async onSessionDataChange(_) {
        await this.updateStateBySession();
    }
    async updateStateBySession() {
        this.subscriptionCollection.update(session_1.session.getProductCollection());
        let { action, oldStudioVerse } = await this.getActionState();
        let hasSBSLicense = this.hasSubscriptionLicense();
        this.setState({ ...this.state, action, hasSBSLicense, oldStudioVerse });
    }
    getDataAutomationRule(action) {
        return `${common_1.MAIN_VIEWS.studioVerse.key}${action}`;
    }
    async onDemoNowClick(_) {
        await this.installAllPlugins();
    }
    async onInstallAllPluginsClick(_) {
        await this.installAllPlugins();
    }
    async onCheckWCAClick(_) {
        this.context(common_1.MAIN_VIEWS[types_5.eMainViewType.subscription]);
    }
    async onInstallStudioVerseClick(_) {
        await this.installStudioVerse();
    }
    async installAllPlugins() {
        let action = types_2.eSubscriptionSetupAction.requireInstall;
        let selectedLicense = undefined;
        if (!this.subscriptionCollection.highTier) {
            logger_1.logger.warn(`${this.constructor.name}::installAllPlugins high tier is not defined`);
            return;
        }
        if (!this.subscriptionCollection.metadata.samplesInstalled && this.subscriptionCollection.getSampleOptions() === types_3.eSampleLibraryOptions.none) {
            this.subscriptionCollection.toggleSamples(types_3.eSampleLibraryOptions.sd);
        }
        else if (this.subscriptionCollection.metadata.samplesInstalled) {
            this.subscriptionCollection.toggleSamples(types_3.eSampleLibraryOptions.none);
        }
        let samplesAlreadyInstalled = this.subscriptionCollection.metadata.samplesInstalled;
        let sampleOptions = this.subscriptionCollection.getSampleOptions();
        let dialogResult = await dialogService_1.dialogService.showCustomDialog(types_2.eCustomDialog.subscriptionSetup, {
            action: action,
            sampleOptions,
            samplesAlreadyInstalled,
            selectedLicense,
            targetDevice: session_1.session.mainDevice,
            subscriptionCollection: this.subscriptionCollection
        });
        if (dialogResult.resultType !== types_2.eDialogResult.ok) {
            return;
        }
        let dialogResultObject = dialogResult.resultObject;
        sampleOptions = dialogResultObject.sampleLibraryOptions;
        let instrumentsDataFolder = sampleOptions !== types_3.eSampleLibraryOptions.none && dialogResultObject.sampleLibraryPath ?
            dialogResultObject.sampleLibraryPath :
            userSettings_1.userSettings.installation.instrumentsDataFolder;
        if (sampleOptions !== types_3.eSampleLibraryOptions.none && !!instrumentsDataFolder) {
            this.subscriptionCollection.toggleSamples(sampleOptions);
        }
        await (0, utils_1.sleep)(uiHelpers_1.DIALOG_TIMEOUT_MS);
        await session_1.session.install({
            processSource: types_4.eCentralProcessSource.studioVerse,
            products: this.subscriptionCollection.getProductsToInstall(),
            licenses: [],
            shouldActivateLicenses: false,
            source: common_3.CLOUD_DEVICE, target: session_1.session.mainDevice,
            instrumentDataFolder: instrumentsDataFolder,
        });
    }
    async installStudioVerse() {
        let { current: studioVerse } = await this.getStudioVerseProducts();
        if (studioVerse.length === 0) {
            logger_1.logger.warn(`${this.constructor.name}::installStudioVerse was called but no products matched for StudioVerse`);
            return;
        }
        if (!await (0, uiHelpers_1.validateOSWithDialog)(studioVerse)) {
            logger_1.logger.warn(`${this.constructor.name}::installStudioVerse incompatible OS`);
            return;
        }
        await session_1.session.install({
            processSource: types_4.eCentralProcessSource.studioVerse,
            products: studioVerse,
            licenses: [],
            shouldActivateLicenses: false,
            source: common_3.CLOUD_DEVICE, target: session_1.session.mainDevice,
            instrumentDataFolder: userSettings_1.userSettings.installation.instrumentsDataFolder,
        });
    }
    async getStudioVerseProducts() {
        if (centralSettings_1.centralSettings.studioVerseVersionID <= 0) {
            return { current: [], old: [] };
        }
        const bundleProductNames = await session_1.session.getBundleContent(centralSettings_1.centralSettings.studioVerseVersionID);
        return {
            current: session_1.session.getProductCollection()
                .filter(p => p.majorVersion === centralSettings_1.centralSettings.maxReleasedVersion && bundleProductNames.includes(p.name)) ?? null,
            old: session_1.session.getProductCollection()
                .filter(p => p.majorVersion < centralSettings_1.centralSettings.maxReleasedVersion && bundleProductNames.includes(p.name) || p.name === common_5.STUDIORACK_NAME) ?? null
        };
    }
    renderMoreInfoAction() {
        return React.createElement("div", { className: "moreInfo" },
            translation_1.translation.STUDIOVERSE__MORE_INFO__TEXT_1,
            React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.STUDIOVERSE__MORE_INFO__LINK, uri: wavesData_1.wavesData.studioVerseKnowledgeBase }),
            translation_1.translation.STUDIOVERSE__MORE_INFO__TEXT_2);
    }
    async marketingBannersChanged() {
        let studioVerseMarketingLinkLarge = personalizedBannerService_1.personalizedBannerService.getStudioVerseMarketingLinkLarge();
        this.setState({
            studioVerseMarketingLinkLarge: studioVerseMarketingLinkLarge ?? this.state.studioVerseMarketingLinkLarge
        });
    }
}
exports.StudioVerse = StudioVerse;
StudioVerse.contextType = navigationContext_1.NavigationContext;
__decorate([
    decorators_1.bind
], StudioVerse.prototype, "onSessionDataChange", null);
__decorate([
    componentDecorators_1.stopEvent
], StudioVerse.prototype, "onDemoNowClick", null);
__decorate([
    componentDecorators_1.stopEvent
], StudioVerse.prototype, "onInstallAllPluginsClick", null);
__decorate([
    componentDecorators_1.stopEvent
], StudioVerse.prototype, "onCheckWCAClick", null);
__decorate([
    componentDecorators_1.stopEvent
], StudioVerse.prototype, "onInstallStudioVerseClick", null);
__decorate([
    decorators_1.bind
], StudioVerse.prototype, "marketingBannersChanged", null);
var eActionState;
(function (eActionState) {
    eActionState[eActionState["login"] = 0] = "login";
    eActionState[eActionState["noStudioVerseNoPlugins"] = 1] = "noStudioVerseNoPlugins";
    eActionState[eActionState["studioVerseNoPlugins"] = 2] = "studioVerseNoPlugins";
    eActionState[eActionState["oldStudioVerseNoPlugins"] = 3] = "oldStudioVerseNoPlugins";
    eActionState[eActionState["noStudioVerseSomePlugins"] = 4] = "noStudioVerseSomePlugins";
    eActionState[eActionState["studioVerseSomePlugins"] = 5] = "studioVerseSomePlugins";
    eActionState[eActionState["noStudioVerseOldPlugins"] = 6] = "noStudioVerseOldPlugins";
    eActionState[eActionState["studioVerseOldPlugins"] = 7] = "studioVerseOldPlugins";
    eActionState[eActionState["noStudioVerseAllPlugins"] = 8] = "noStudioVerseAllPlugins";
    eActionState[eActionState["studioVerseAllPlugins"] = 9] = "studioVerseAllPlugins";
    eActionState[eActionState["partialStudioVerseSomePlugins"] = 10] = "partialStudioVerseSomePlugins";
})(eActionState || (eActionState = {}));
