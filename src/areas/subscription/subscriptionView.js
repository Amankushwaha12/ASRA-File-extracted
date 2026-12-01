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
exports.SubscriptionView = void 0;
const React = __importStar(require("react"));
const lodash_1 = require("lodash");
const common_1 = require("../main/common");
const header_1 = require("../shared/controls/header");
const scrollbar_1 = __importDefault(require("../shared/controls/scrollbar"));
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const common_2 = require("../shared/drawer/common");
const componentDecorators_1 = require("../shared/componentDecorators");
const dialogService_1 = require("../../services/dialog/dialogService");
const session_1 = require("../../session/session");
const decorators_1 = require("../../services/decorators/decorators");
const translation_1 = require("../../services/translation/translation");
const types_1 = require("../../services/configuration/central/types");
const types_2 = require("../../services/centralProcesses/types");
const common_3 = require("../../session/common");
const userSettings_1 = require("../../services/configuration/user/userSettings");
const devicesService_1 = require("../../services/devices/devicesService");
const openExternal_1 = require("../../services/externalProcess/openExternal");
const subscriptions_1 = require("./components/subscriptions");
const externalLink_1 = require("../shared/links/externalLink");
const subscriptionBrowsableCollection_1 = require("./shared/subscriptionBrowsableCollection");
const types_3 = require("../../services/dialog/types");
const types_4 = require("../../services/devices/types");
const types_5 = require("../../services/configuration/user/types");
const osService_1 = require("../../services/os/osService");
const logger_1 = require("../../services/log/logger");
const common_4 = require("../../services/version/common");
const common_5 = require("../../services/configuration/central/common");
const utils_1 = require("../../services/utils");
const actionFooter_1 = require("../footer/actionFooter");
const types_6 = require("../main/types");
const navigationContext_1 = require("../contexts/navigationContext");
const types_7 = require("../shared/types");
const types_8 = require("./shared/types");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const tooltip_1 = require("../shared/controls/tooltip");
const common_6 = require("../products/common");
const types_9 = require("../products/types");
const uiHelpers_1 = require("../shared/uiHelpers");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const personalizedBannerService_1 = require("../../services/marketing/personalizedBannerService");
const bannerDrawer_1 = __importDefault(require("../shared/drawer/bannerDrawer"));
const loginButton_1 = __importDefault(require("../shared/controls/loginButton"));
const createAccountLink_1 = __importDefault(require("../shared/controls/createAccountLink"));
const actionButton_1 = __importDefault(require("../shared/controls/actionButton"));
const smartActions_1 = __importDefault(require("../smartActions/smartActions"));
const systemRequirements_1 = __importDefault(require("./components/systemRequirements"));
const upgradeTier_1 = __importDefault(require("./components/upgradeTier"));
const NAVIGATION_SUSPEND = 250;
class SubscriptionView extends React.Component {
    constructor(props) {
        super(props);
        this.subscriptionCollection = new subscriptionBrowsableCollection_1.SubscriptionBrowsableCollection();
        this.state = {
            action: eActionState.login,
            showAppLinks: false,
            showLegacyLinks: false,
            subscriptionMarketingLinkLarge: ""
        };
        this.headlineID = (0, lodash_1.uniqueId)("lblHeadline");
        this.taglineID = (0, lodash_1.uniqueId)("lblTagline");
        this.belowID = (0, lodash_1.uniqueId)("lblBelow");
    }
    componentDidMount() {
        this.subscriptionCollection.toggleSamples(types_5.eSampleLibraryOptions.sd);
        session_1.session.onSessionDataChange.subscribe(this.onSessionDataChanged);
        this.updateStateBySession();
        session_1.session.onExternalInstallationRequest.subscribe(this.onExternalInstallationRequest);
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(this.marketingBannersChanged);
    }
    componentWillUnmount() {
        session_1.session.onSessionDataChange.unsubscribe(this.onSessionDataChanged);
        session_1.session.onExternalInstallationRequest.unsubscribe(this.onExternalInstallationRequest);
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribe(this.marketingBannersChanged);
    }
    render() {
        let mv = common_1.MAIN_VIEWS.subscription;
        let currentlyLoggedIn = session_1.session.currentlyLoggedIn;
        return React.createElement("div", { className: `${(0, common_1.getViewClassName)(mv)} drawerShown hotspotContainer`, "data-tour-id": mv.tourID },
            React.createElement(header_1.Header, { title: translation_1.translation.SUBSCRIPTION__VIEW__HEADER }),
            React.createElement(scrollbar_1.default, null,
                this.renderMainContent(),
                currentlyLoggedIn && React.createElement(subscriptions_1.Subscriptions, { subscriptionLicenses: this.subscriptionCollection.getSubscriptions() })),
            React.createElement(bannerDrawer_1.default, { specialsUri: this.state.subscriptionMarketingLinkLarge, marketingBannerType: common_2.eMarketingBannerType.large }),
            React.createElement(actionFooter_1.ActionFooter, { parentView: types_6.eMainViewType.subscription }));
    }
    renderHeadline(text) {
        return React.createElement("label", { className: "headline", id: this.headlineID }, text);
    }
    renderTagline(text) {
        return React.createElement("label", { className: "tagline", id: this.taglineID }, text);
    }
    renderMainContent() {
        let headline = translation_1.translation.SUBSCRIPTION__WELCOME_TO_WAVES_SUBSCRIPTION__HEADLINE;
        let tagline = translation_1.translation.SUBSCRIPTION__WAVES_SUBSCRIPTIONS_IS_HERE__TAGLINE;
        let links = null;
        let ctas = [];
        let iconName = "central";
        let showSystemRequirements = true;
        let showUpgradeSubscription = session_1.session.metadata.subscriptionTier === types_1.eSubscriptionTier.partial;
        let action = this.state.action;
        switch (action) {
            case eActionState.login:
                headline = (0, utils_1.stringFormat)(translation_1.translation.SUBSCRIPTION__LOGIN__HEADLINE, appInformationService_1.appInformationService.name);
                tagline = translation_1.translation.SUBSCRIPTION__LOGIN__TAGLINE;
                ctas.push(React.createElement(loginButton_1.default, { className: "large hotspotItem", autofocus: true, accessibility: { ariaDescribedBy: this.taglineID }, "data-automation-role": AUTOMATION_ROLES[action], onLoginComplete: this.onLoginComplete }), React.createElement(createAccountLink_1.default, null));
                showUpgradeSubscription = false;
                showSystemRequirements = false;
                break;
            case eActionState.installAndActivate:
                tagline = translation_1.translation.SUBSCRIPTION__WAVES_SUBSCRIPTION_ANY_TIER__TAGLINE;
                ctas.push(React.createElement(actionButton_1.default, { classNames: "large hotspotItem", "aria-describedby": this.taglineID, caption: translation_1.translation.SUBSCRIPTION__INSTALL_AND_ACTIVATE__BUTTON, onAction: e => this.onInstallAndActivateClick(e), "data-automation-role": AUTOMATION_ROLES[action], requiresNetworkStatus: types_7.NETWORK_STATUS_ONLINE }));
                iconName = "download";
                break;
            case eActionState.install:
                ctas.push(React.createElement(actionButton_1.default, { key: "install", classNames: "large hotspotItem", "aria-describedby": this.taglineID, caption: translation_1.translation.SUBSCRIPTION__INSTALL__BUTTON, onAction: e => this.onInstallClick(e), "data-automation-role": AUTOMATION_ROLES[action], requiresNetworkStatus: types_7.NETWORK_STATUS_ONLINE }));
                tagline = translation_1.translation.SUBSCRIPTION__WAVES_SUBSCRIPTION_INSTALL__TAGLINE;
                iconName = "download";
                break;
            case eActionState.subscribe:
                ctas.push(React.createElement(actionButton_1.default, { key: "subscribe", classNames: "large hotspotItem", "aria-describedby": `${this.taglineID} ${this.belowID}`, caption: translation_1.translation.SUBSCRIPTION__SUBSCRIBE__BUTTON, onAction: e => this.onSubscribeClick(e), "data-automation-role": AUTOMATION_ROLES[action], requiresNetworkStatus: types_7.NETWORK_STATUS_ONLINE }));
                iconName = "creative";
                if (this.isCompatibleWithSubscription() && !this.areSubscriptionProductsInstalled()) {
                    ctas.push(React.createElement("button", { className: "nondescript hotspotItem", key: "tryDemo", "data-automation-role": AUTOMATION_ROLES.installDemo, onClick: e => this.onTryNowClick(e) },
                        translation_1.translation.SUBSCRIPTION__INSTALL_DEMO__BUTTON,
                        React.createElement(tooltip_1.Tooltip, { text: translation_1.translation.SUBSCRIPTION__INSTALL_DEMO__TOOLTIP, direction: tooltip_1.eTooltipDirection.right })), React.createElement("label", { className: "below", id: this.belowID, "aria-hidden": true }, translation_1.translation.SUBSCRIPTION__INSTALL_DEMO__BELOW));
                }
                showUpgradeSubscription = false;
                break;
            case eActionState.upgrade:
                headline = translation_1.translation.SUBSCRIPTION__READY__HEADLINE;
                tagline = translation_1.translation.SUBSCRIPTION__READY__TAGLINE;
                links = React.createElement("div", { className: "links" },
                    translation_1.translation.SUBSCRIPTION__UPGRADE__TAGLINE,
                    React.createElement("a", { className: "hotspotItem", draggable: false, "aria-label": (0, utils_1.stringFormat)("%s %s", translation_1.translation.SUBSCRIPTION__UPGRADE__TAGLINE, translation_1.translation.SUBSCRIPTION__UPGRADE__TAGLINE_LINK), href: "#", onClick: () => this.installHelper(false) }, translation_1.translation.SUBSCRIPTION__UPGRADE__TAGLINE_LINK));
                showSystemRequirements = false;
                iconName = "good";
                break;
            case eActionState.activate:
                ctas.push(React.createElement(actionButton_1.default, { key: "activate", classNames: "large hotspotItem", "aria-describedby": this.taglineID, caption: translation_1.translation.SUBSCRIPTION__ACTIVATE__BUTTON, onAction: e => this.onActivateClick(e), "data-automation-role": AUTOMATION_ROLES[action], requiresNetworkStatus: types_7.NETWORK_STATUS_ONLINE }));
                tagline = translation_1.translation.SUBSCRIPTION__ACTIVATE__TAGLINE;
                showSystemRequirements = false;
                iconName = "activate";
                break;
            case eActionState.update:
                headline = translation_1.translation.SUBSCRIPTION__UPDATE__HEADLINE;
                switch (this.subscriptionCollection.metadata.update) {
                    case types_8.eUpdateType.binary:
                        tagline = translation_1.translation.SUBSCRIPTION__UPDATE_BINARY__TAGLINE;
                        break;
                    case types_8.eUpdateType.newContent:
                        tagline = translation_1.translation.SUBSCRIPTION__UPDATE_NEW_CONTENT__TAGLINE;
                        break;
                    case types_8.eUpdateType.newVersion:
                        tagline = translation_1.translation.SUBSCRIPTION__UPDATE_NEW_VERSION__TAGLINE;
                        break;
                    default:
                        tagline = translation_1.translation.SUBSCRIPTION__UPDATE_BOTH__TAGLINE;
                }
                ctas.push(React.createElement(actionButton_1.default, { key: "update", classNames: "large hotspotItem", caption: translation_1.translation.SUBSCRIPTION__UPDATE__BUTTON, onAction: e => this.onUpdateClick(e), "aria-describedby": this.taglineID, "data-automation-role": AUTOMATION_ROLES[action], requiresNetworkStatus: types_7.NETWORK_STATUS_ONLINE }), React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION__UPDATE_RELEASE_NOTES__LINK, uri: wavesData_1.wavesData.subscriptionReleaseNotes, className: "releaseNotes", hotspotItem: true }));
                iconName = "update";
                break;
            case eActionState.noAvailableLicense:
                tagline = translation_1.translation.SUBSCRIPTION__NO_AVAILABLE_LICENSES__TAGLINE;
                ctas.push(React.createElement(actionButton_1.default, { key: "subscribe", classNames: "large hotspotItem", "aria-describedby": this.taglineID, caption: translation_1.translation.SUBSCRIPTION__ADD_SUBSCRIPTION__BUTTON, onAction: e => this.onAddSubscriptionClick(e), "data-automation-role": AUTOMATION_ROLES[action], requiresNetworkStatus: types_7.NETWORK_STATUS_ONLINE }), React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION__HOW_TO_MOVE_LICENSES__LINK, uri: wavesData_1.wavesData.subscriptionHowToMoveLicenses, hotspotItem: true }));
                showSystemRequirements = false;
                break;
            default:
                headline = translation_1.translation.SUBSCRIPTION__READY__HEADLINE;
                tagline = translation_1.translation.SUBSCRIPTION__READY__TAGLINE;
                showUpgradeSubscription = false;
                showSystemRequirements = false;
                iconName = "good";
        }
        let addendum = this.renderAddendum(showSystemRequirements, showUpgradeSubscription);
        return React.createElement(smartActions_1.default, { key: eActionState[this.state.action], headline: this.renderHeadline(headline), links: links, tagline: this.renderTagline(tagline), imageUri: `creativeAccess/${iconName}.svg`, addendum: addendum }, ...ctas);
    }
    onSessionDataChanged(_sf) {
        this.updateStateBySession();
    }
    updateStateBySession() {
        this.subscriptionCollection.update(session_1.session.getProductCollection());
        let newState = null;
        if (!session_1.session.currentlyLoggedIn && this.state.action !== eActionState.login) {
            newState = { ...this.state, action: eActionState.login, showAppLinks: false, showLegacyLinks: false };
        }
        else if (session_1.session.currentlyLoggedIn) {
            let showAppLinks = session_1.session.hasApplications();
            let showLegacyLinks = session_1.session.hasLegacyLicenses();
            let action;
            let activatedTier = this.subscriptionCollection.metadata.activatedTier;
            if (session_1.session.metadata.subscriptionTier === types_1.eSubscriptionTier.none) {
                action = eActionState.subscribe;
            }
            else {
                if (this.isUpdateAvailable()) {
                    action = eActionState.update;
                }
                else if (this.subscriptionCollection.highTier && !(this.subscriptionCollection.metadata.isInstalled || this.subscriptionCollection.metadata.installedPercentage == 100) ||
                    this.subscriptionCollection.metadata.highestInstallation.tier < activatedTier) {
                    if (this.subscriptionCollection.metadata.canBeActivated && (!this.subscriptionCollection.metadata.activated || activatedTier < session_1.session.metadata.subscriptionTier)) {
                        action = eActionState.installAndActivate;
                    }
                    else {
                        action = eActionState.install;
                    }
                }
                else if ((this.subscriptionCollection.metadata.isInstalled || this.subscriptionCollection.metadata.installedPercentage == 100) && !this.subscriptionCollection.metadata.activated && this.subscriptionCollection.metadata.canBeActivated) {
                    action = eActionState.activate;
                }
                else if ((session_1.session.metadata.subscriptionTier !== types_1.eSubscriptionTier.none) && (this.subscriptionCollection.metadata.isInstalled || this.subscriptionCollection.metadata.installedPercentage == 100) &&
                    !this.subscriptionCollection.metadata.activated && !this.subscriptionCollection.metadata.canBeActivated) {
                    action = eActionState.noAvailableLicense;
                }
                else if (this.subscriptionCollection.metadata.highestInstallation.tier === types_1.eSubscriptionTier.partial) {
                    action = eActionState.upgrade;
                }
                else {
                    action = eActionState.enjoy;
                }
            }
            newState = { ...this.state, action, showAppLinks, showLegacyLinks };
        }
        if (newState) {
            this.setState(newState);
        }
    }
    async onLoginComplete() {
        await (0, utils_1.sleep)(NAVIGATION_SUSPEND);
        if (session_1.session.currentlyLoggedIn && session_1.session.metadata.subscriptionTier === types_1.eSubscriptionTier.none && session_1.session.hasNonSubscriptionProducts() &&
            centralSettings_1.centralSettings.tourVersion <= userSettings_1.userSettings.tours.welcomeVersion) {
            this.context(common_1.MAIN_VIEWS[common_1.MAIN_VIEWS.products.key], { group: types_9.eProductsGroupType.myProducts });
        }
    }
    async onInstallAndActivateClick(_e) {
        await this.installHelper(false);
    }
    async installHelper(forceShowSetup, digestedLicense) {
        let shouldShowSetup = userSettings_1.userSettings.installation.showSubscriptionSetup || forceShowSetup;
        let actionRequired = shouldShowSetup ? types_3.eSubscriptionSetupAction.all : types_3.eSubscriptionSetupAction.none;
        let highTier = this.subscriptionCollection.highTier || this.subscriptionCollection.products[0];
        let activatedTier = this.subscriptionCollection.metadata.activatedTier;
        let activationRequired = !this.subscriptionCollection.metadata.activated;
        let samplesAlreadyInstalled = this.subscriptionCollection.metadata.samplesInstalled;
        let installationRequired = !highTier.isInstalled || !samplesAlreadyInstalled;
        let sampleOptions = types_5.eSampleLibraryOptions.none;
        let targetDevice = devicesService_1.devicesService.physicalDevices.find(d => d.id === userSettings_1.userSettings.installation.licenseDevice);
        let selectedLicense = digestedLicense;
        let installAllPlugins = false;
        let selectedProduct = undefined;
        let newInstallationSettings = null;
        let instrumentsDataFolder = userSettings_1.userSettings.installation.instrumentsDataFolder;
        if (activationRequired || this.subscriptionCollection.metadata.highestInstallation.tier != types_1.eSubscriptionTier.full) {
            actionRequired |= types_3.eSubscriptionSetupAction.requireActivation;
            let availableLicenseCount = +!!selectedLicense;
            if (availableLicenseCount === 0) {
                for (let p of this.subscriptionCollection.products) {
                    if (p.sbsTierType <= activatedTier) {
                        continue;
                    }
                    let availableLicenses = p.licenses.filter(l => l.canBeActivated);
                    if (availableLicenses.length > 0) {
                        selectedLicense ||= { product: p, licenseInfo: availableLicenses[0] };
                        availableLicenseCount += availableLicenses.length;
                    }
                    if (availableLicenseCount > 1) {
                        shouldShowSetup = true;
                        break;
                    }
                }
            }
            if (!targetDevice || targetDevice.status !== types_4.eDeviceStatus.normal || availableLicenseCount === 0) {
                shouldShowSetup = true;
            }
            if (availableLicenseCount === 0 && (!installationRequired || session_1.session.metadata.subscriptionTier !== types_1.eSubscriptionTier.none)) {
                actionRequired &= ~types_3.eSubscriptionSetupAction.requireActivation;
            }
            if (activatedTier === types_1.eSubscriptionTier.full) {
                actionRequired &= ~types_3.eSubscriptionSetupAction.requireActivation;
            }
        }
        else if (shouldShowSetup && !activationRequired) {
            actionRequired &= ~types_3.eSubscriptionSetupAction.requireActivation;
        }
        if (installationRequired) {
            actionRequired |= types_3.eSubscriptionSetupAction.requireInstall;
            let validateSpace = await (0, common_6.validateRequiredSpaceForSubscription)(this.subscriptionCollection.getRequiredSpace(), session_1.session.mainDevice?.path ?? "", instrumentsDataFolder);
            if (!validateSpace.isValid) {
                shouldShowSetup = true;
            }
        }
        if (!samplesAlreadyInstalled) {
            actionRequired |= types_3.eSubscriptionSetupAction.requireInstall | types_3.eSubscriptionSetupAction.requireSampleLibraries;
            shouldShowSetup = true;
            if (!osService_1.osService.hostType && userSettings_1.userSettings.advancedMode.handleRelatedProductsByDefault) {
                sampleOptions = this.subscriptionCollection.getSampleOptions();
            }
            else {
                logger_1.logger.info(`${this.constructor.name}::installHelper samples are not installed and will not be auto-selected ${osService_1.osService.hostType}`);
            }
        }
        if (shouldShowSetup) {
            targetDevice ||= session_1.session.mainDevice || devicesService_1.devicesService.physicalDevices?.[0];
            let dialogResult = await dialogService_1.dialogService.showCustomDialog(types_3.eCustomDialog.subscriptionSetup, {
                action: actionRequired,
                sampleOptions, samplesAlreadyInstalled,
                selectedLicense, targetDevice,
                subscriptionCollection: this.subscriptionCollection
            });
            if (dialogResult.resultType !== types_3.eDialogResult.ok) {
                return;
            }
            let dialogResultObject = dialogResult.resultObject;
            selectedLicense = dialogResultObject.selectedLicense;
            sampleOptions = dialogResultObject.sampleLibraryOptions;
            targetDevice = dialogResultObject.targetDevice;
            installAllPlugins = dialogResultObject.installAll;
            selectedProduct = (installAllPlugins) ? undefined : selectedLicense?.product ?? this.getLowTier();
            instrumentsDataFolder = sampleOptions !== types_5.eSampleLibraryOptions.none && dialogResultObject.sampleLibraryPath ?
                dialogResultObject.sampleLibraryPath :
                userSettings_1.userSettings.installation.instrumentsDataFolder;
            if (sampleOptions !== types_5.eSampleLibraryOptions.none && selectedLicense && instrumentsDataFolder &&
                instrumentsDataFolder !== userSettings_1.userSettings.installation.instrumentsDataFolder) {
                newInstallationSettings = {
                    ...userSettings_1.userSettings.installation, showSubscriptionSetup: false, instrumentsDataFolder: instrumentsDataFolder
                };
            }
            if (targetDevice?.id) {
                newInstallationSettings = {
                    ...(newInstallationSettings || userSettings_1.userSettings.installation),
                    licenseDevice: targetDevice.id
                };
            }
        }
        this.subscriptionCollection.toggleSamples(sampleOptions);
        await (0, utils_1.sleep)(uiHelpers_1.DIALOG_TIMEOUT_MS);
        let installResult = await session_1.session.install({
            processSource: types_2.eCentralProcessSource.subscription,
            products: this.subscriptionCollection.getProductsToInstall(selectedProduct),
            licenses: selectedLicense ? [selectedLicense] : [],
            shouldActivateLicenses: !!selectedLicense,
            source: common_3.CLOUD_DEVICE, target: targetDevice || session_1.session.mainDevice,
            instrumentDataFolder: instrumentsDataFolder,
        });
        if (installResult.success && newInstallationSettings) {
            await userSettings_1.userSettings.update({ installation: newInstallationSettings });
        }
        else if (!installResult.success && instrumentsDataFolder !== userSettings_1.userSettings.installation.instrumentsDataFolder) {
            await userSettings_1.userSettings.update({ installation: { ...userSettings_1.userSettings.installation, instrumentsDataFolder: instrumentsDataFolder } });
        }
    }
    async onInstallClick(_e) {
        await this.installHelper(false);
    }
    async onSubscribeClick(_e) {
        await openExternal_1.openExternal.open(wavesData_1.wavesData.subscriptionSubscribeCTA);
    }
    async onAddSubscriptionClick(_e) {
        await openExternal_1.openExternal.open(wavesData_1.wavesData.subscriptionAddSubscriptionCTA);
    }
    async onTryNowClick(_e) {
        await this.installHelper(false);
    }
    async onUpdateClick(_) {
        let products = [];
        let versionsToUpdate = [];
        if (this.subscriptionCollection.newContent.length > 0) {
            products.push(...this.subscriptionCollection.newContent);
            if (products.some(p => p.sbsTierType === types_1.eSubscriptionTier.full)) {
                products = products.filter(p => p.sbsTierType !== types_1.eSubscriptionTier.partial);
            }
        }
        if (this.subscriptionCollection.metadata.update != types_8.eUpdateType.newVersion) {
            if (this.subscriptionCollection.binaryUpdates.length > 0) {
                versionsToUpdate.push(...(0, lodash_1.uniq)(this.subscriptionCollection.binaryUpdates.map(bu => bu.repositoryKey)));
            }
        }
        if (products.length === 0 && versionsToUpdate.length === 0) {
            products.push(...this.subscriptionCollection.getProductsToInstall());
            logger_1.logger.warn(`${this.constructor.name}::onUpdateClick an update was detected but no binaries or new content update found. assuming update to the bundle`);
        }
        let savedSampleOptions = this.subscriptionCollection.getSampleOptions();
        let hasSpace = true;
        let validateSpace = undefined;
        let highTier = this.subscriptionCollection.highTier;
        let installedSbsProduct = highTier?.isInstalled ? highTier : this.getLowTier();
        try {
            this.subscriptionCollection.toggleSamples(types_5.eSampleLibraryOptions.none);
            validateSpace = await (0, common_6.validateRequiredSpaceForSubscription)(this.subscriptionCollection.getRequiredSpace(installedSbsProduct), session_1.session.mainDevice?.path ?? "", userSettings_1.userSettings.installation.instrumentsDataFolder);
            hasSpace = validateSpace.isValid;
        }
        finally {
            this.subscriptionCollection.toggleSamples(savedSampleOptions);
        }
        let res = await dialogService_1.dialogService.showCustomDialog(types_3.eCustomDialog.updateList, {
            continueButtonCaption: hasSpace ? translation_1.translation.UPDATE__UPDATE__BUTTON : translation_1.translation.UPDATE__CLOSE__BUTTON,
            binaryUpdates: this.subscriptionCollection.binaryUpdates,
            atbUpdates: this.subscriptionCollection.atbUpdates,
            newContent: products,
            validateSpaceResult: validateSpace
        });
        if (!hasSpace || res.resultType !== types_3.eDialogResult.ok) {
            return;
        }
        await session_1.session.install({
            processSource: types_2.eCentralProcessSource.subscription,
            products: products,
            versionsToUpdate: versionsToUpdate,
            licenses: [],
            shouldActivateLicenses: false,
            source: common_3.CLOUD_DEVICE, target: session_1.session.mainDevice
        });
    }
    async onActivateClick(_) {
        return this.activate();
    }
    async activate(license) {
        let shouldShowSetup = userSettings_1.userSettings.installation.showSubscriptionSetup;
        let selectedLicense = license;
        let targetDevice = devicesService_1.devicesService.physicalDevices.find(d => d.id === userSettings_1.userSettings.installation.licenseDevice);
        for (let sp of session_1.session.getSubscriptionProducts()) {
            let licenses = sp.licenses.filter(l => l.canBeActivated);
            if (licenses.length > 0) {
                if (!selectedLicense) {
                    selectedLicense = { licenseInfo: licenses[0], product: sp };
                    if (licenses.length > 1) {
                        shouldShowSetup = true;
                        break;
                    }
                }
                else {
                    shouldShowSetup = true;
                    break;
                }
            }
        }
        if (!targetDevice || targetDevice.status !== types_4.eDeviceStatus.normal) {
            shouldShowSetup = true;
        }
        if (shouldShowSetup) {
            targetDevice ||= session_1.session.mainDevice || devicesService_1.devicesService.physicalDevices?.[0];
            let dialogResult = await dialogService_1.dialogService.showCustomDialog(types_3.eCustomDialog.subscriptionSetup, {
                selectedLicense, action: types_3.eSubscriptionSetupAction.requireActivation, sampleOptions: types_5.eSampleLibraryOptions.none, targetDevice
            });
            if (dialogResult.resultType !== types_3.eDialogResult.ok) {
                return;
            }
            let dialogResultObject = dialogResult.resultObject;
            targetDevice = dialogResultObject.targetDevice;
            selectedLicense = dialogResultObject.selectedLicense;
        }
        if (targetDevice && selectedLicense) {
            await session_1.session.moveLicenses([selectedLicense], targetDevice);
        }
        else {
            logger_1.logger.warn(`${this.constructor.name}::activate missing info [${targetDevice?.id ?? "missing device"}] or license [${selectedLicense?.licenseInfo?.guid ?? "missing license"}]`);
        }
    }
    async marketingBannersChanged() {
        let subscriptionMarketingLinkLarge = personalizedBannerService_1.personalizedBannerService.getSubscriptionMarketingLinkLarge();
        this.setState({
            subscriptionMarketingLinkLarge: subscriptionMarketingLinkLarge ?? this.state.subscriptionMarketingLinkLarge
        });
    }
    isCompatibleWithSubscription() {
        let result = true;
        let highTier = session_1.session.getSubscriptionProducts()?.find(p => p.sbsTierType === types_1.eSubscriptionTier.full) ?? null;
        if (!!highTier) {
            let minOSVersion = (0, common_5.getMinRequiredOSByRepositoryKeys)(osService_1.osService.osType, [highTier.repositoryKey]);
            if (minOSVersion) {
                result = (0, common_4.compareVersions)(osService_1.osService.osVersion, minOSVersion) >= 0;
            }
        }
        return result;
    }
    areSubscriptionProductsInstalled() {
        return this.subscriptionCollection.metadata.isInstalled;
    }
    async onExternalInstallationRequest(externalRequestInfo) {
        let installDigestedProducts = externalRequestInfo.productsAndLicenses;
        if ((0, common_3.areInstallDigestedProductsSBS)(installDigestedProducts)) {
            this.context?.(common_1.MAIN_VIEWS[common_1.MAIN_VIEWS.subscription.key]);
            await (0, utils_1.sleep)(uiHelpers_1.DIALOG_TIMEOUT_MS);
            this.subscriptionCollection.toggleSamples(installDigestedProducts.selectedSamples);
            if (this.subscriptionCollection.metadata.isInstalled && this.subscriptionCollection.metadata.activated && !this.isUpdateAvailable()) {
                logger_1.logger.info(`${this.constructor.name}::onExternalInstallationRequest requested to install/activate but already up and running`);
            }
            else if (!this.subscriptionCollection.metadata.activated && this.subscriptionCollection.metadata.isInstalled && !this.isUpdateAvailable()) {
                return this.activate(installDigestedProducts.licenses[0]);
            }
            else {
                return this.installHelper(true, installDigestedProducts.licenses[0]);
            }
        }
    }
    isUpdateAvailable() {
        return this.subscriptionCollection.metadata.update !== types_8.eUpdateType.none;
    }
    getLowTier() {
        return this.subscriptionCollection.products.find(sp => sp.sbsTierType === types_1.eSubscriptionTier.partial && sp.majorVersion === centralSettings_1.centralSettings.maxReleasedVersion);
    }
    renderAddendum(showSystemRequirements, showUpgradeSubscription) {
        let result = null;
        if (showSystemRequirements || showUpgradeSubscription) {
            let nodes = [];
            if (showSystemRequirements) {
                nodes.push(React.createElement(systemRequirements_1.default, { key: "systemRequirements", systemRequirementsUrl: wavesData_1.wavesData.systemRequirements, supportedDAWSUrl: wavesData_1.wavesData.supportedDaws }));
            }
            if (showUpgradeSubscription) {
                let highTierProductName = this.subscriptionCollection.highTier?.name ?? translation_1.translation.SUBSCRIPTION__DEFAULT_HIGH_TIER__NAME;
                nodes.push(React.createElement(upgradeTier_1.default, { key: "upgrade", highTierProductName: highTierProductName }));
            }
            result = React.createElement(React.Fragment, null, ...nodes);
        }
        return result;
    }
}
exports.SubscriptionView = SubscriptionView;
SubscriptionView.contextType = navigationContext_1.NavigationContext;
__decorate([
    decorators_1.bind
], SubscriptionView.prototype, "onSessionDataChanged", null);
__decorate([
    decorators_1.bind
], SubscriptionView.prototype, "onLoginComplete", null);
__decorate([
    componentDecorators_1.stopEvent
], SubscriptionView.prototype, "onInstallAndActivateClick", null);
__decorate([
    componentDecorators_1.stopEvent
], SubscriptionView.prototype, "onInstallClick", null);
__decorate([
    componentDecorators_1.stopEvent
], SubscriptionView.prototype, "onAddSubscriptionClick", null);
__decorate([
    componentDecorators_1.stopEvent
], SubscriptionView.prototype, "onTryNowClick", null);
__decorate([
    componentDecorators_1.stopEvent
], SubscriptionView.prototype, "onUpdateClick", null);
__decorate([
    componentDecorators_1.stopEvent
], SubscriptionView.prototype, "onActivateClick", null);
__decorate([
    decorators_1.bind
], SubscriptionView.prototype, "marketingBannersChanged", null);
__decorate([
    decorators_1.bind
], SubscriptionView.prototype, "onExternalInstallationRequest", null);
var eActionState;
(function (eActionState) {
    eActionState[eActionState["login"] = 0] = "login";
    eActionState[eActionState["subscribe"] = 1] = "subscribe";
    eActionState[eActionState["installAndActivate"] = 2] = "installAndActivate";
    eActionState[eActionState["install"] = 3] = "install";
    eActionState[eActionState["activate"] = 4] = "activate";
    eActionState[eActionState["update"] = 5] = "update";
    eActionState[eActionState["upgrade"] = 6] = "upgrade";
    eActionState[eActionState["noAvailableLicense"] = 7] = "noAvailableLicense";
    eActionState[eActionState["enjoy"] = 8] = "enjoy";
})(eActionState || (eActionState = {}));
const AUTOMATION_ROLES = {
    [eActionState.login]: "subscriptionLoginButton",
    [eActionState.subscribe]: "subscriptionAccessButton",
    [eActionState.installAndActivate]: "subscriptionInstallAndActivateButton",
    [eActionState.install]: "subscriptionInstallButton",
    [eActionState.activate]: "subscriptionActivateButton",
    [eActionState.update]: "subscriptionUpdateButton",
    [eActionState.upgrade]: "subscriptionUpgradeButton",
    [eActionState.enjoy]: "subscriptionEnjoyButton",
    [eActionState.noAvailableLicense]: "subscriptionAddSubscriptionButton",
    installDemo: "subscriptionInstallDemoButton"
};
