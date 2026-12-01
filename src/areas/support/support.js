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
exports.Support = void 0;
const React = __importStar(require("react"));
const wleService_1 = require("../../services/wle/wleService");
const InstlWrapper_1 = require("../../services/instl/InstlWrapper");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const osService_1 = require("../../services/os/osService");
const header_1 = require("../shared/controls/header");
const translation_1 = require("../../services/translation/translation");
const userSettings_1 = require("../../services/configuration/user/userSettings");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const externalLink_1 = require("../shared/links/externalLink");
const collapsible_1 = require("../shared/controls/collapsible");
const openExternal_1 = require("../../services/externalProcess/openExternal");
const componentDecorators_1 = require("../shared/componentDecorators");
const scrollbar_1 = __importDefault(require("../shared/controls/scrollbar"));
const utils_1 = require("../../services/utils");
const types_1 = require("../../services/os/types");
const common_1 = require("../../services/version/common");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const common_2 = require("../shared/drawer/common");
const common_3 = require("../main/common");
const themeContext_1 = require("../contexts/themeContext");
const imageIcon_1 = require("../shared/icons/imageIcon");
const personalizedBannerService_1 = require("../../services/marketing/personalizedBannerService");
const decorators_1 = require("../../services/decorators/decorators");
const browseIcon_1 = __importDefault(require("../shared/icons/browseIcon"));
const eulaExternalLink_1 = __importDefault(require("../shared/support/eulaExternalLink"));
const supportGroup_1 = __importDefault(require("./components/supportGroup"));
const systemInformationVersion_1 = __importDefault(require("./components/systemInformationVersion"));
const bannerDrawer_1 = __importDefault(require("../shared/drawer/bannerDrawer"));
const supportCustomRepoRev_1 = __importDefault(require("./components/supportCustomRepoRev"));
class Support extends React.Component {
    constructor(props) {
        super(props);
        this.versionClicksCount = 0;
        this.state = Support.lastState || {
            centralVersionString: (0, common_1.versionMajorMinorFixToString)(appInformationService_1.appInformationService.version),
            osVersionAsString: `${(0, utils_1.capitalizeFirstLetter)(types_1.eOSType[osService_1.osService.osType])} ${(0, common_1.versionToString)(osService_1.osService.osVersion)}`,
            supportMarketingLinkLarge: ""
        };
        this.thirdPartyAttributionsPath = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "..", "..", "third-party-attributions.html");
        Support.lastState = this.state;
    }
    async componentDidMount() {
        if (!this.state.wleVersionString || !this.state.instlVersionString) {
            let wleVersion = await wleService_1.wleService.getVersion();
            let instlVersion = await InstlWrapper_1.instlWrapper.getVersion();
            this.saveStateAndUpdate({
                ...this.state, instlVersionString: (0, common_1.versionToString)(instlVersion),
                wleVersionString: (0, common_1.versionToString)(wleVersion)
            });
        }
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(this.marketingBannersChanged);
    }
    componentWillUnmount() {
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribe(this.marketingBannersChanged);
    }
    render() {
        let appName = appInformationService_1.appInformationService.name;
        return React.createElement("div", { className: "supportView drawerShown hotspotContainer", "data-tour-id": common_3.MAIN_VIEWS.support.tourID },
            React.createElement(header_1.Header, { title: common_3.MAIN_VIEWS.support.text }),
            React.createElement(scrollbar_1.default, null,
                React.createElement("div", { className: "groups" },
                    React.createElement("div", { className: "group" },
                        React.createElement("div", { className: "title" },
                            translation_1.translation.SUPPORT__SUPPORT__TITLE,
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: (0, utils_1.stringFormat)(translation_1.translation.SUPPORT__WAVES_CENTRAL_USER_MANUAL__LINK, appName), uri: wavesData_1.wavesData.manualUri, hotspotItem: true, tourID: "manualLink" })),
                        osService_1.osService.metadata.isAIO && this.renderLV1Articles(),
                        React.createElement(collapsible_1.Collapsible, { title: translation_1.translation.SUPPORT__HELP__TITLE, className: "row", defaultCollapsed: osService_1.osService.metadata.isAIO, toggleClaasName: "hotspotItem" },
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__SUPPORT__LINK, uri: wavesData_1.wavesData.supportFormSupportLink }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__SUBSCRIPTION__LINK, uri: wavesData_1.wavesData.supportFormCreativeAccessFAQ }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__WAVES_UPDATE_PLAN__LINK, uri: wavesData_1.wavesData.supportFormWup }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__FAQ__LINK, uri: wavesData_1.wavesData.supportV17Faq }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__REGISTER_SERIAL__LINK, uri: wavesData_1.wavesData.supportFormRegister }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LOGIN_ISSUES__LINK, uri: wavesData_1.wavesData.loginHelpLink }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: (0, utils_1.stringFormat)(translation_1.translation.SUPPORT__CENTRAL_ERRORS__LINK, appName), uri: wavesData_1.wavesData.supportCentralErrorAndTroubleshooting }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: (0, utils_1.stringFormat)(translation_1.translation.SUPPORT__DISCONNECTED_DEVICE__LINK, appName), uri: wavesData_1.wavesData.supportDisconnectedDeviceIssues }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: (0, utils_1.stringFormat)(translation_1.translation.SUPPORT__INSTALLATION_FAILED__LINK, appName), uri: wavesData_1.wavesData.supportInstallationFailed }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__MOVE_LICENSES__LINK, uri: wavesData_1.wavesData.supportMoveLicenses }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__RESCAN__LINK, uri: wavesData_1.wavesData.supportRescan }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__DOWNLOAD_LEGACY_INSTALLER__LINK, uri: wavesData_1.wavesData.supportFormLegacyInstaller }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__DOWNLOAD_SAMPLE_LIBRARIES, uri: wavesData_1.wavesData.supportDownloadSamples }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__DOWNLOAD_TEAM_VIEWER__LINK, uri: wavesData_1.wavesData.downloadTeamViewer })),
                        React.createElement(collapsible_1.Collapsible, { title: translation_1.translation.SUPPORT__SPECS__TITLE, className: "row", defaultCollapsed: true, toggleClaasName: "hotspotItem" },
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__SYSTEM_REQUIREMENTS__LINK, uri: wavesData_1.wavesData.supportFormSystemRequirements }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__SUPPORTED_HOSTS__LINK, uri: wavesData_1.wavesData.supportFormSupportedHosts }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__RELEASE_NOTES__LINK, uri: wavesData_1.wavesData.supportReleaseNotes })),
                        React.createElement(collapsible_1.Collapsible, { title: translation_1.translation.SUPPORT__LEGAL__TITLE, className: "row", defaultCollapsed: true, toggleClaasName: "hotspotItem" },
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__THIRD_PARTY_NOTICE__LINK, path: this.thirdPartyAttributionsPath }),
                            React.createElement(eulaExternalLink_1.default, null),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__PRIVACY_POLICY__LINK, uri: wavesData_1.wavesData.supportPrivacyPolicy }),
                            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__USAGE_DATA_TRACKING__LINK, uri: wavesData_1.wavesData.supportUsageDataTracking })),
                        React.createElement(collapsible_1.Collapsible, { title: translation_1.translation.SUPPORT__SYS_INFO__TITLE, className: "row", defaultCollapsed: true, toggleClaasName: "hotspotItem" },
                            React.createElement(systemInformationVersion_1.default, { classes: "row", title: translation_1.translation.SUPPORT__CENTRAL_VERSION__TITLE, version: this.state.centralVersionString, onClick: () => this.onCentralVersionClick() }),
                            React.createElement(systemInformationVersion_1.default, { classes: "row", title: translation_1.translation.SUPPORT__WLE_VERSION__TITLE, version: this.state.wleVersionString }),
                            React.createElement(systemInformationVersion_1.default, { classes: "row", title: translation_1.translation.SUPPORT__INSTL_VERSION__TITLE, version: this.state.instlVersionString }),
                            React.createElement(systemInformationVersion_1.default, { classes: "row", title: translation_1.translation.SUPPORT__CENTRAL_BUILD_NUM__TITLE, version: appInformationService_1.appInformationService.buildInfo.buildNumber }),
                            React.createElement(systemInformationVersion_1.default, { classes: "row", title: translation_1.translation.SUPPORT__CENTRAL_MACHINE_NAME__TITLE, version: appInformationService_1.appInformationService.buildInfo.machineName }),
                            this.renderAdvancedSystemInformation())))),
            React.createElement("div", { className: "footer" },
                React.createElement("label", { className: "contactUs", "aria-hidden": true },
                    translation_1.translation.SUPPORT__FOOTER__FOR_ANY_QUESTIONS_CONTACT_US__TITLE,
                    ":"),
                React.createElement(imageIcon_1.MemoizedIcon, { className: "mailIcon", imageUri: `controls/${this.context}/mail-disable.svg` }),
                React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__EMAIL_TECH_SUPPORT__LINK, uri: wavesData_1.wavesData.supportFormContactSupport, tourID: "emailTechSupport" }),
                React.createElement("span", { className: "separator", "aria-hidden": true }, "\u00A0"),
                React.createElement(imageIcon_1.MemoizedIcon, { className: "phoneIcon", imageUri: `controls/${this.context}/phone-disable.svg` }),
                React.createElement("label", { className: "phone", "aria-hidden": true }, wavesData_1.wavesData.techSupportPhone),
                React.createElement("label", { className: "longDistanceWarning", title: translation_1.translation.SUPPORT__LONG_DISTANCE_WARNING__TITLE },
                    "(",
                    translation_1.translation.SUPPORT__LONG_DISTANCE_WARNING__TITLE,
                    ")")),
            React.createElement(bannerDrawer_1.default, { specialsUri: this.state.supportMarketingLinkLarge, marketingBannerType: common_2.eMarketingBannerType.large }));
    }
    renderLV1Articles() {
        return React.createElement(collapsible_1.Collapsible, { title: translation_1.translation.SUPPORT__LV1_CLASSIC__TITLE, className: "row", defaultCollapsed: false, toggleClaasName: "hotspotItem" },
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_KNOWLEDGE_BASE, uri: wavesData_1.wavesData.supportLV1KnowledgeBase }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_FIX_LICENSE, uri: wavesData_1.wavesData.supportLV1FixLicense }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_CONNECT, uri: wavesData_1.wavesData.supportLV1Connect }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_SOLVE_LOGIN_FAILED, uri: wavesData_1.wavesData.supportLV1SolveLogin }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_CONFIG_CLOCKING, uri: wavesData_1.wavesData.supportLV1ConfigClocking }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_IMPORT_SESSIONS, uri: wavesData_1.wavesData.supportLV1ImportSessions }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_DIRECT_RECORDING, uri: wavesData_1.wavesData.supportLV1DirectRecording }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_IO_DRIVER_SHARING, uri: wavesData_1.wavesData.supportLV1IODriverSharing }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_MEDIA_PLAYER, uri: wavesData_1.wavesData.supportLV1MediaPlayer }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_MYREMOTE_SETUP, uri: wavesData_1.wavesData.supportLV1MyRemoteSetup }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_ADJUST_BRIGHTNESS, uri: wavesData_1.wavesData.supportLV1AdjustBrightness }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_REVERT_DEFAULT, uri: wavesData_1.wavesData.supportLV1RevertDefault }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__LV1_IMPORT_PRESETS, uri: wavesData_1.wavesData.supportLV1ImportPresets }),
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__FAQ__LINK, uri: wavesData_1.wavesData.supportV17Faq }));
    }
    renderAdvancedSystemInformation() {
        if (!userSettings_1.userSettings.advancedMode.showAdvancedSettings) {
            return null;
        }
        let processVersions = process.version && React.createElement(React.Fragment, null,
            React.createElement(systemInformationVersion_1.default, { key: "electronVersion", classes: "row", title: translation_1.translation.SUPPORT__ELECTRON_VERSION__TITLE, version: process.versions.electron }),
            React.createElement(systemInformationVersion_1.default, { key: "nodeVersion", classes: "row", title: translation_1.translation.SUPPORT__NODE_VERSION__TITLE, version: process.versions.node }));
        return React.createElement(React.Fragment, null,
            processVersions,
            centralSettings_1.centralSettings.onlineProducts.map(o => React.createElement(supportCustomRepoRev_1.default, { majorRepositoryVersion: o.repositoryKey, key: `customRepository_${o.repositoryKey}` })),
            React.createElement(supportGroup_1.default, { key: "paths", classNames: "paths" },
                React.createElement("div", { className: "row pathContainer" },
                    React.createElement("label", { className: "caption" }, translation_1.translation.SUPPORT__LOGS_FOLDER__TITLE),
                    React.createElement("label", { className: "path", title: osService_1.osService.dumpPath },
                        React.createElement(browseIcon_1.default, { onClick: e => this.onOpenPathClick(e, osService_1.osService.dumpPath) }),
                        osService_1.osService.dumpPath)),
                InstlWrapper_1.instlWrapper.getInstlLocations().map(instl => React.createElement("div", { className: "row pathContainer", key: instl.uri },
                    React.createElement("label", { className: "caption" }, instl.friendlyName),
                    React.createElement("label", { className: "path" },
                        React.createElement(browseIcon_1.default, { onClick: e => this.onOpenPathClick(e, instl.uri) }),
                        instl.uri)))));
    }
    saveStateAndUpdate(newState) {
        this.setState(newState);
        Support.lastState = newState;
    }
    async marketingBannersChanged() {
        let supportMarketingLinkLarge = personalizedBannerService_1.personalizedBannerService.getSupportMarketingLinkLarge();
        this.setState({
            supportMarketingLinkLarge: supportMarketingLinkLarge ?? this.state.supportMarketingLinkLarge
        });
    }
    async onCentralVersionClick() {
        if (++this.versionClicksCount > 8 && !userSettings_1.userSettings.advancedMode.showAdvancedSettings) {
            let advancedMode = { ...userSettings_1.userSettings.advancedMode, showAdvancedSettings: true };
            await userSettings_1.userSettings.update({ advancedMode });
            this.saveStateAndUpdate({ ...this.state });
        }
    }
    onOpenPathClick(_, path) {
        openExternal_1.openExternal.browse(path);
    }
}
exports.Support = Support;
Support.contextType = themeContext_1.ThemeContext;
__decorate([
    decorators_1.bind
], Support.prototype, "marketingBannersChanged", null);
__decorate([
    componentDecorators_1.stopEvent
], Support.prototype, "onOpenPathClick", null);
