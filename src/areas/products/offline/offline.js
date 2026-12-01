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
exports.Offline = void 0;
const React = __importStar(require("react"));
const lodash_1 = require("lodash");
const common_1 = require("../common");
const offlineInstallerService_1 = require("../../../services/offlineInstaller/offlineInstallerService");
const offlineInstallerBrowsableProductCollection_1 = require("./offlineInstallerBrowsableProductCollection");
const session_1 = require("../../../session/session");
const logger_1 = require("../../../services/log/logger");
const types_1 = require("../types");
const userSettings_1 = require("../../../services/configuration/user/userSettings");
const osService_1 = require("../../../services/os/osService");
const translation_1 = require("../../../services/translation/translation");
const componentDecorators_1 = require("../../shared/componentDecorators");
const types_2 = require("../../../services/os/types");
const dialogService_1 = require("../../../services/dialog/dialogService");
const types_3 = require("../../../services/types");
const header_1 = require("../../shared/controls/header");
const productsHeader_1 = require("../drawer/productsHeader");
const types_4 = require("./types");
const types_5 = require("../../shared/types");
const productsDrawer_1 = require("../drawer/productsDrawer");
const types_6 = require("../../../products/types");
const types_7 = require("../../../services/centralProcesses/types");
const productsList_1 = require("../online/shared/productsList");
const common_2 = require("../../../session/common");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const centralErrorCodes_1 = require("../../../services/error/centralErrorCodes");
const common_3 = require("./common");
const common_4 = require("../../shared/drawer/common");
const centralRemoteConfiguration_1 = require("../../../services/configuration/remote/centralRemoteConfiguration");
const common_5 = require("../../main/common");
const filters_1 = require("../filters");
const decorators_1 = require("../../../services/decorators/decorators");
const onlineSubscriptionReadyProductsCollection_1 = require("../online/onlineSubscriptionReadyProductsCollection");
const types_8 = require("../../../services/configuration/user/types");
const actionFooter_1 = require("../../footer/actionFooter");
const types_9 = require("../../main/types");
const scrollbar_1 = __importDefault(require("../../shared/controls/scrollbar"));
const externalLink_1 = require("../../shared/links/externalLink");
const onlineStatusContext_1 = require("../../contexts/onlineStatusContext");
const types_10 = require("../../../services/network/types");
const common_6 = require("../../shared/common");
const progress_1 = require("../../dialogs/progress");
const utils_1 = require("../../utils");
const common_7 = require("../../../services/offlineInstaller/common");
const utils_2 = require("../../../services/utils");
const appInformationService_1 = require("../../../services/appInformation/appInformationService");
const personalizedBannerService_1 = require("../../../services/marketing/personalizedBannerService");
const bannerDrawer_1 = __importDefault(require("../../shared/drawer/bannerDrawer"));
const collapseDrawer_1 = __importDefault(require("../../shared/icons/collapseDrawer"));
const offlineInstallersList_1 = __importDefault(require("./offlineInstallersList"));
const smartActions_1 = __importDefault(require("../../smartActions/smartActions"));
const actionButton_1 = __importDefault(require("../../shared/controls/actionButton"));
const systemRequirements_1 = __importDefault(require("../../subscription/components/systemRequirements"));
const loginButton_1 = __importDefault(require("../../shared/controls/loginButton"));
const classnames_1 = __importDefault(require("classnames"));
const textNotice_1 = __importDefault(require("../../shared/drawer/notice/textNotice"));
const INSTALL_OPTIONS_DEBOUNCE_MS = 750;
class Offline extends React.Component {
    constructor(props) {
        super(props);
        this.headlineID = (0, lodash_1.uniqueId)("lblHeadline");
        this.taglineID = (0, lodash_1.uniqueId)("lblTagline");
        this.precompiledInfoID = (0, lodash_1.uniqueId)("lblPrecompiledInfo");
        this.updateInstallOptionsDebounce = (0, lodash_1.debounce)(newInstallOptions => this.updateInstallOptions(newInstallOptions), INSTALL_OPTIONS_DEBOUNCE_MS);
        this.debouncedNarrateSearchResults = (0, lodash_1.debounce)(this.narrateSearchResults, common_1.SEARCH_RESULTS_NARRATION_DEBOUNCE_MS).bind(this);
        this.knownInstallers = new Map();
        this.createInstallerProductsCollection = new onlineSubscriptionReadyProductsCollection_1.OnlineSubscriptionReadyProductsCollection(true);
        this.state = Offline.getDefaultState(this.knownInstallers.size > 0);
    }
    static getDefaultState(foundInstallers) {
        let targetPath = (0, common_3.getDefaultTargetPathValidation)();
        return {
            installOptions: {
                installType: foundInstallers ? types_1.eSoftwareInstallOptions.install : types_1.eSoftwareInstallOptions.licensesOnly,
                targetLicenseDeviceID: session_1.session.mainDevice ? session_1.session.mainDevice.id : userSettings_1.userSettings.installation.licenseDevice,
                targetOS: osService_1.osService.osType,
                setTargetDeviceAsDefault: false,
                createShortcuts: userSettings_1.userSettings.installation.createShortcuts,
                targetPath: { ...targetPath },
                instrumentsDataFolder: {
                    value: userSettings_1.userSettings.installation.instrumentsDataFolder,
                    isValid: true,
                    message: ""
                },
                requireSpaceValidation: { value: { requiredGB: 0, availableGB: 0 }, isValid: true, message: "" },
                noLicenses: types_1.eInstallationConfirmationStatus.required,
                missingSampleLibraries: types_1.eInstallationConfirmationStatus.required,
                unsupportedOS: types_1.eInstallationConfirmationStatus.required,
                duplicatedLicenses: types_1.eInstallationConfirmationStatus.required,
                fixedLicense: types_1.eInstallationConfirmationStatus.required,
                alreadyExistInstallerInPath: types_1.eInstallationConfirmationStatus.notRequired,
                activatedLicensesIncludedInLink: types_1.eInstallationConfirmationStatus.notRequired,
                otherUpdatesAvailable: types_1.eInstallationConfirmationStatus.notRequired,
                selectAllUpdatesTogether: false,
                activateLicensesOnRemoteMachine: false,
                installAgainIfRelevant: false,
                remoteExecutionOptions: {
                    executeRemote: false,
                    sampleOptions: types_8.eSampleLibraryOptions.sd,
                    targetDeviceName: "",
                    timeoutValue: userSettings_1.userSettings.adminMode.linkTimeout
                },
            },
            offlineInstallerFilter: {
                sorting: {
                    sortType: types_4.eOfflineInstallerSortType.name,
                    direction: types_5.eSortDirection.asc
                }
            },
            filter: (0, filters_1.getOfflineProductsFilter)(),
            showProductsFor: osService_1.osService.osType,
            showDrawer: true,
            offlineMarketingLinkLarge: "",
            subscriptionMarketingLinkLarge: "",
            installing: false,
            searchBoxAriaLive: ""
        };
    }
    componentDidMount() {
        offlineInstallerService_1.offlineInstallerService.onSelectOfflineInstaller.subscribe(this.onSelectedInstallerChanged);
        offlineInstallerService_1.offlineInstallerService.onConnectedDevicesScanned.subscribe(this.onInstallersScanned);
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(this.marketingBannersChanged);
        session_1.session.onSessionDataChange.subscribe(this.onSessionDataChanged);
        offlineInstallerService_1.offlineInstallerService.scanAndNotify();
    }
    componentWillUnmount() {
        offlineInstallerService_1.offlineInstallerService.onSelectOfflineInstaller.unsubscribe(this.onSelectedInstallerChanged);
        offlineInstallerService_1.offlineInstallerService.onConnectedDevicesScanned.unsubscribe(this.onInstallersScanned);
        session_1.session.onSessionDataChange.unsubscribe(this.onSessionDataChanged);
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribe(this.marketingBannersChanged);
    }
    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.isActive || this.lastKnownInstallersCount !== this.knownInstallers.size;
    }
    render() {
        const dataTourID = common_5.MAIN_VIEWS.offline.tourID;
        this.lastKnownInstallersCount = this.knownInstallers.size;
        let installOptions = this.state.installOptions;
        if (installOptions.installType === types_1.eSoftwareInstallOptions.licensesOnly) {
            return this.renderDefaultView();
        }
        let installers = [...this.knownInstallers.values()];
        let specialNotices = this.renderSpecialDrawerNotices(installers);
        let drawerShown = specialNotices.length > 0 || this.state.showDrawer && this.state.installOptions.installType !== types_1.eSoftwareInstallOptions.licensesOnly;
        let className = (0, classnames_1.default)((0, common_5.getViewClassName)(common_5.MAIN_VIEWS.offline), types_1.eSoftwareInstallOptions[installOptions.installType], { drawerShown }, "tabs", "hotspotContainer");
        let activeInstaller = installers.find(a => a.isActive);
        let productsCollection = installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller
            ? this.createInstallerProductsCollection
            : activeInstaller && Offline.getProductsByCurrentOS(activeInstaller);
        return React.createElement("div", { className: className, "data-tour-id": dataTourID },
            React.createElement(header_1.Header, { title: this.getViewTitle(), titleChild: this.renderTitleChild() },
                React.createElement(productsHeader_1.ProductsHeader, { freeText: this.props.freeText, onFreeTextChanged: this.onFreeTextChanged, searchBoxAriaLive: this.state.searchBoxAriaLive })),
            this.renderContent(installers, activeInstaller, productsCollection, installOptions),
            drawerShown && this.renderDrawer(activeInstaller, productsCollection, specialNotices),
            this.renderFooter());
    }
    renderDefaultView() {
        let mv = common_5.MAIN_VIEWS.offline;
        let currentlyLoggedIn = session_1.session.currentlyLoggedIn;
        let onlineStatus = this.context;
        let headline = this.renderHeadline();
        let tagline = this.renderTagline();
        let addendum = this.renderAddendum();
        let ctas = [];
        if (!osService_1.osService.osSupported) {
            ctas.push(React.createElement(React.Fragment, null, translation_1.translation.PRODUCTS__OFFLINE__CREATE_AN_OFFLINE_INSTALLER_UNSUPPORTED_OS_TITLE));
        }
        else {
            if (!session_1.session.currentlyLoggedIn) {
                ctas.push(React.createElement(loginButton_1.default, { className: "large hotspotItem", autofocus: true }));
            }
            else if (onlineStatus !== types_10.eOnlineStatus.noNetwork) {
                ctas.push(React.createElement(actionButton_1.default, { key: "create", classNames: "large hotspotItem", caption: translation_1.translation.OFFLINE_INSTALLER__CREATE_INSTALLER__BUTTON, onAction: e => this.onCreateInstallerClick(e), requiresNetworkStatus: types_5.NETWORK_STATUS_ALL }));
            }
            ctas.push(React.createElement(actionButton_1.default, { key: "open", classNames: "large secondary hotspotItem", caption: translation_1.translation.OFFLINE_INSTALLER__OPEN_INSTALLER__BUTTON, onAction: e => this.onBrowseInstallerClick(e), requiresNetworkStatus: types_5.NETWORK_STATUS_ALL }));
        }
        return React.createElement("div", { className: `${(0, common_5.getViewClassName)(mv)} offlineMenu drawerShown hotspotContainer`, "data-tour-id": mv.tourID },
            React.createElement(header_1.Header, { title: translation_1.translation.OFFLINE_INSTALLER__VIEW__HEADER }),
            React.createElement(scrollbar_1.default, null,
                React.createElement(smartActions_1.default, { headline: headline, tagline: tagline, imageUri: `creativeAccess/creative.svg`, addendum: addendum }, ...ctas),
                React.createElement("div", { className: "precompiled" },
                    React.createElement("div", { className: "header" },
                        React.createElement("label", { className: "title", id: this.precompiledInfoID },
                            translation_1.translation.OFFLINE_INSTALLER__PRECOMPILED_INSTALLERS__INFO,
                            React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.OFFLINE_INSTALLER__PRECOMPILED_INSTALLERS__LINK, uri: wavesData_1.wavesData.offlineInstallerPrecompiledLegacy, hotspotItem: true, accessibility: { labelledBy: this.precompiledInfoID } }))))),
            React.createElement(bannerDrawer_1.default, { specialsUri: this.state.subscriptionMarketingLinkLarge, marketingBannerType: common_4.eMarketingBannerType.large }),
            currentlyLoggedIn && React.createElement(actionFooter_1.ActionFooter, { parentView: types_9.eMainViewType.offline }));
    }
    renderHeadline() {
        return React.createElement("label", { className: "headline", id: this.headlineID }, translation_1.translation.OFFLINE_INSTALLER__WELCOME__HEADER);
    }
    renderTagline() {
        let onlineStatus = this.context;
        let content;
        if (onlineStatus === types_10.eOnlineStatus.noNetwork) {
            content = translation_1.translation.OFFLINE_INSTALLER__NO_NETWORK__TAGLINE;
        }
        else if (osService_1.osService.osSupported && !session_1.session.currentlyLoggedIn) {
            content = `${translation_1.translation.OFFLINE_INSTALLER__GENERAL__TAGLINE}\n${translation_1.translation.PRODUCTS__OFFLINE__CREATE_AN_OFFLINE_INSTALLER_YOU_MUST_LOGIN_TITLE}`;
        }
        else {
            content = translation_1.translation.OFFLINE_INSTALLER__GENERAL__TAGLINE;
        }
        return React.createElement("span", { className: "tagline", id: this.taglineID }, content);
    }
    renderAddendum() {
        return React.createElement(systemRequirements_1.default, { key: "systemRequirements", systemRequirementsUrl: wavesData_1.wavesData.offlineInstallerSystemRequirements, supportedDAWSUrl: wavesData_1.wavesData.offlineInstallerSupportedDaws });
    }
    renderContent(installers, activeInstaller, productsCollection, installOptions) {
        if (installOptions.installType === types_1.eSoftwareInstallOptions.licensesOnly) {
            throw new Error("Offline::renderContent invalid render command, can' render none as content");
        }
        else if (installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller) {
            return React.createElement(productsList_1.ProductsList, { productCollection: productsCollection, allowLicenseSelection: false, filter: this.state.filter, setFilter: newFilter => this.setFilter(newFilter), freeText: this.props.freeText, onFreeTextChanged: this.props.onFreeTextChanged, onToggleSelectAll: selectAll => this.createInstallerSelectAll(selectAll), onProductClick: product => this.onCreateInstallerProductClick(product), onRelatedProductClick: (product, options) => this.onCreateInstallerRelatedProductClick(product, options), onTabGroupClick: g => this.onCreateInstallerGroupClick(g), onLicenseClick: (p, l) => this.onCreateInstallerLicenseClick(p, l), installOptions: installOptions });
        }
        else {
            return React.createElement(offlineInstallersList_1.default, { offlineInstallers: installers, offlineInstallerFilter: this.state.offlineInstallerFilter, shouldHandleLicenses: false, freeText: this.props.freeText, filter: this.state.filter, setFilter: newFilter => this.setFilter(newFilter), onFreeTextChanged: this.props.onFreeTextChanged, toggleSelectAll: installerWrapper => this.toggleSelectAll(installerWrapper), onProductClick: (installerWrapper, product) => this.onOfflineProductClick(installerWrapper, product), onRelatedProductClick: (installerWrapper, product, options) => this.onOfflineRelatedProductClick(installerWrapper, product, options), onColumnHeaderClick: c => this.onColumnHeaderClick(c) });
        }
    }
    renderDrawer(activeInstaller, productsCollection, specialNotices) {
        if (specialNotices.length === 0 && (!productsCollection || !productsCollection.hasSelected())) {
            return React.createElement(bannerDrawer_1.default, { specialsUri: this.state.offlineMarketingLinkLarge, marketingBannerType: common_4.eMarketingBannerType.large });
        }
        return React.createElement(productsDrawer_1.ProductsDrawer, { filter: this.state.filter, setFilter: newFilter => this.setFilter(newFilter), productCollection: productsCollection, hideActions: false, onRelatedProductClick: (product, related) => activeInstaller && this.onOfflineRelatedProductClick(activeInstaller, product, related), onProductClick: product => this.onDrawerProductClick(productsCollection, product), toggleDrawer: () => this.toggleDrawer(), installOptions: this.state.installOptions, onUnselectAllUpdates: () => this.onUnselectAllUpdates(), onChangeInstallOptions: (newInstallOptions, noDebounce) => this.onChangeInstallOptions(newInstallOptions, noDebounce), drawerAction: this.getDrawerAction(activeInstaller, productsCollection), specialNotices: specialNotices });
    }
    renderTitleChild() {
        if ([types_1.eSoftwareInstallOptions.install, types_1.eSoftwareInstallOptions.createInstaller].includes(this.state.installOptions.installType)) {
            return React.createElement(collapseDrawer_1.default, { onClick: e => this.onReturnToMenu(e), altText: translation_1.translation.PRODUCTS__OFFLINE__BACK__ALT_TEXT });
        }
        return null;
    }
    renderSpecialDrawerNotices(installers) {
        let results = [];
        if (this.state.installOptions.installType === types_1.eSoftwareInstallOptions.install) {
            let unsupportedInstallers = installers.filter(installer => !installer.isSupported)
                .map(installer => installer.installer.metadata.title);
            if (unsupportedInstallers.length > 0) {
                if (unsupportedInstallers.length >= productsDrawer_1.MAX_PRODUCT_NAMES_IN_NOTICE) {
                    unsupportedInstallers = [...unsupportedInstallers.slice(0, productsDrawer_1.MAX_PRODUCT_NAMES_IN_NOTICE), "..."];
                }
                results.push(React.createElement(textNotice_1.default, { caption: (0, utils_2.stringFormat)(translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__APP_OUTDATED__TITLE, appInformationService_1.appInformationService.name), key: "appOutdated", type: common_4.eNoticeType.attention, text: (0, utils_2.stringFormat)(translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__APP_OUTDATED__NOTICE, appInformationService_1.appInformationService.name, unsupportedInstallers.join(", "), appInformationService_1.appInformationService.name) }));
            }
        }
        return results;
    }
    getDrawerAction(activeInstaller, productCollection) {
        let selectedProducts = productCollection ? productCollection.getSelected() : [];
        let hasSelectedItems = selectedProducts.length > 0;
        let goButtonDisabled = !hasSelectedItems;
        let installOptions = this.state.installOptions;
        let caption = installOptions.installType === types_1.eSoftwareInstallOptions.install ? translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__INSTALL
            : translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__CREATE_INSTALLER;
        let assistanceMessage = translation_1.translation.PRODUCTS__DRAWER__INSTALL_ASSISTANCE_MESSAGE;
        let hasRequiresVmProducts = selectedProducts.some(p => p.product.isVmRequired);
        let hasRequiresAioProducts = selectedProducts.some(p => p.product.isAioRequired);
        let hasAllowedAioProductsOnly = selectedProducts.every(p => p.product.isAioAllowed || p.product.availability === types_6.eAvailability.internal);
        let hasAllowedVenueProductsOnly = selectedProducts.every(p => p.product.isVenueAllowed || p.product.availability === types_6.eAvailability.internal);
        let unsupportedOS = selectedProducts.length > 0 && !(0, common_1.areProductsSystemCompatible)(osService_1.osService.osType, osService_1.osService.osVersion, selectedProducts.map(p => p.product));
        if (!goButtonDisabled && installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller) {
            goButtonDisabled = !installOptions.targetPath.isValid || !session_1.session.currentlyLoggedIn ||
                (installOptions.noLicenses === types_1.eInstallationConfirmationStatus.required);
        }
        if (!goButtonDisabled) {
            goButtonDisabled = !(0, common_1.validateInstallOptions)(installOptions, selectedProducts);
        }
        if (!goButtonDisabled && installOptions.installType === types_1.eSoftwareInstallOptions.install) {
            goButtonDisabled = (0, utils_1.preventSpecialProductsInstallation)(hasRequiresVmProducts, hasRequiresAioProducts, hasAllowedAioProductsOnly, hasAllowedVenueProductsOnly);
        }
        if (!goButtonDisabled && unsupportedOS && installOptions.installType !== types_1.eSoftwareInstallOptions.createInstaller) {
            goButtonDisabled = installOptions.unsupportedOS === types_1.eInstallationConfirmationStatus.required;
        }
        if (installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller) {
            if (hasSelectedItems && installOptions.targetPath.isValid) {
                assistanceMessage = `${translation_1.translation.PRODUCTS__DRAWER__CREATE_AN_INSTALLER_IN_ASSISTANCE_MESSAGE} ${installOptions.targetPath.value}.`;
            }
            else {
                assistanceMessage = translation_1.translation.PRODUCTS__DRAWER__EMPTY_CREATE_INSTALLER_ASSISTANCE_MESSAGE;
            }
        }
        return {
            caption: caption,
            disabled: goButtonDisabled,
            assistanceMessage: assistanceMessage,
            requiresNetworkStatus: (installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller) ?
                types_5.NETWORK_STATUS_ONLINE : types_5.NETWORK_STATUS_ALL,
            onClick: (e) => this.onGoClick(e)
        };
    }
    renderFooter() {
        const installingFromOffline = this.state.installOptions.installType === types_1.eSoftwareInstallOptions.install &&
            centralRemoteConfiguration_1.centralRemoteConfiguration.isOnlineInstallationAvailable && session_1.session.currentlyLoggedIn;
        return React.createElement(actionFooter_1.ActionFooter, { parentView: types_9.eMainViewType.offline, installingFromOffline: installingFromOffline, onCreateInstallerClick: e => this.onCreateInstallerClick(e) });
    }
    setFilter(newFilter) {
        this.setState({ ...this.state, filter: newFilter });
    }
    async onSelectedInstallerChanged(sr) {
        if (!sr || dialogService_1.dialogService.hasOpenedDialog()) {
            return;
        }
        let folder = sr.folder;
        if (this.knownInstallers.has(folder)) {
            this.knownInstallers.delete(folder);
        }
        this.deactivateAndUnselectAll();
        let loadedInstallerWrapper = Offline.installerToWrapper(sr, false);
        this.knownInstallers = new Map([[folder, loadedInstallerWrapper], ...this.knownInstallers.entries()]);
        let newState = { ...this.state, filter: (0, filters_1.getOfflineProductsFilter)() };
        newState.installOptions.installType = types_1.eSoftwareInstallOptions.install;
        await this.validateAndSetState(newState);
    }
    async marketingBannersChanged() {
        let offlineMarketingLinkLarge = personalizedBannerService_1.personalizedBannerService.getOfflineMarketingLinkLarge();
        let subscriptionMarketingLinkLarge = personalizedBannerService_1.personalizedBannerService.getSubscriptionMarketingLinkLarge();
        this.setState({
            subscriptionMarketingLinkLarge: subscriptionMarketingLinkLarge ?? this.state.subscriptionMarketingLinkLarge,
            offlineMarketingLinkLarge: offlineMarketingLinkLarge ?? this.state.offlineMarketingLinkLarge
        });
    }
    deactivateAndUnselectAll() {
        this.knownInstallers.forEach(installer => {
            installer.isActive = false;
            installer.windowsProducts.unselectAll();
            installer.macProducts.unselectAll();
        });
        this.createInstallerProductsCollection.unselectAll();
    }
    async validateAndSetState(newState) {
        let productCollection = undefined;
        if (this.state.installOptions.installType === types_1.eSoftwareInstallOptions.install) {
            let currentInstaller = [...this.knownInstallers.values()].find(i => i.isActive);
            if (currentInstaller) {
                productCollection = Offline.getProductsByCurrentOS(currentInstaller);
            }
        }
        else {
            productCollection = this.createInstallerProductsCollection;
        }
        if (productCollection) {
            newState.installOptions.requireSpaceValidation = await (0, common_1.validateRequiredSpace)(productCollection, newState.installOptions);
        }
        this.setState(newState);
    }
    async onGoClick(_) {
        try {
            let installOptions = this.state.installOptions;
            let activeInstaller = this.getActiveInstaller();
            let res;
            if (installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller) {
                res = await Offline.createInstaller(installOptions, this.createInstallerProductsCollection.getProductsToInstall());
            }
            else if (installOptions.installType === types_1.eSoftwareInstallOptions.install) {
                if (!activeInstaller) {
                    await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.OFFLINE_INSTALLER_NO_ACTIVE_INSTALLER.userText);
                    return;
                }
                let productsCollection = Offline.getProductsByCurrentOS(activeInstaller);
                if (!productsCollection || !productsCollection.hasSelected()) {
                    await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.OFFLINE_INSTALLER_NO_PRODUCTS.userText);
                    return;
                }
                this.setState({ installing: true });
                res = await Offline.installFromSource(activeInstaller.installer.device, installOptions, productsCollection.getProductsToInstall(), activeInstaller.installer.metadata.installEngineType);
            }
            else {
                await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.OFFLINE_INSTALLER_NO_INSTALL_TYPE.userText);
                res = {
                    success: false,
                    title: "Go was clicked without selecting target for installation",
                    description: "This is an internal error with Central",
                    duration: 0
                };
            }
            if (res.success) {
                logger_1.logger.verbose("Offline::onGoClick completed successfully", res.title, res.description);
                this.deactivateAndUnselectAll();
                this.reset();
            }
            else {
                logger_1.logger.error("Offline::installFromSource failed", res.title, res.description);
                offlineInstallerService_1.offlineInstallerService.scanAndNotify();
            }
        }
        catch (err) {
            let dialogInfo = {
                title: "", customContentClass: progress_1.Progress, args: [null, true],
                className: "progress",
                autoClosing: common_6.eAutoClosing.none,
                closeable: false
            };
            await dialogService_1.dialogService.showDialog(dialogInfo);
            logger_1.logger.error("Offline::onGoClick error", types_3.CentralError.parse(err));
        }
        this.setState({ installing: false });
    }
    reset() {
        this.setState(this.getDefaultStateForReset(), () => this.props.onFreeTextChanged(undefined));
    }
    getDefaultStateForReset() {
        let result = { ...Offline.getDefaultState(this.knownInstallers.size > 0) };
        let newFilter;
        let newInstallOptions;
        if (this.state.filter.group === types_1.eProductsGroupType.offline) {
            newFilter = { ...result.filter, group: types_1.eProductsGroupType.offline };
            newInstallOptions = { ...result.installOptions, installType: types_1.eSoftwareInstallOptions.install };
        }
        else {
            newFilter = { ...result.filter, group: types_1.eProductsGroupType.myProducts };
            newInstallOptions = { ...result.installOptions, installType: types_1.eSoftwareInstallOptions.createInstaller };
        }
        return { ...result, filter: newFilter, installOptions: newInstallOptions };
    }
    static async installFromSource(sourceDevice, installOptions, productsToInstall, installEngineType) {
        let targetDevice = session_1.session.mainDevice;
        if (!targetDevice) {
            logger_1.logger.warn(centralErrorCodes_1.centralErrorCode.OFFLINE_INSTALLER_INSTALL_FROM_SOURCE_NO_MAIN_DEVICE.userText);
        }
        return await session_1.session.offlineInstall(types_7.eCentralProcessSource.installFromPath, productsToInstall, sourceDevice, targetDevice || common_2.DUMMY_DEVICE, installOptions.instrumentsDataFolder?.value ||
            userSettings_1.userSettings.installation.instrumentsDataFolder, installOptions.createShortcuts, installEngineType);
    }
    static async createInstaller(installOptions, productsToInstall) {
        let result = {
            success: false,
            title: "Failed",
            description: "Could not start",
            duration: 0
        };
        let targetDevice = session_1.session.mainDevice;
        if (!targetDevice) {
            logger_1.logger.warn(centralErrorCodes_1.centralErrorCode.OFFLINE_INSTALLER_CREATE_INSTALLER_NO_MAIN_DEVICE.userText);
        }
        if (!installOptions.targetPath.isValid || (0, lodash_1.isEmpty)(installOptions.targetPath.value)) {
            await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.OFFLINE_INSTALLER_INVALID_PATH.userText);
            return result;
        }
        return await session_1.session.createInstaller(productsToInstall, common_2.CLOUD_DEVICE, targetDevice || common_2.DUMMY_DEVICE, false, installOptions.targetOS, installOptions.targetInstallerTitle || "", installOptions.targetPath.value);
    }
    async updateInstallOptions(newInstallOptions) {
        if (newInstallOptions.targetInstallerTitle !== this.state.installOptions.targetInstallerTitle) {
            let haveAnExistingInstaller = await offlineInstallerService_1.offlineInstallerService.haveInstallerInPath(this.state.installOptions.targetPath.value, newInstallOptions.targetInstallerTitle);
            newInstallOptions.alreadyExistInstallerInPath = haveAnExistingInstaller ? types_1.eInstallationConfirmationStatus.required : types_1.eInstallationConfirmationStatus.notRequired;
        }
        await this.validateAndSetState({ ...this.state, installOptions: newInstallOptions });
    }
    async onChangeInstallOptions(newInstallOptions, noDebounce) {
        return (newInstallOptions.targetInstallerTitle === this.state.installOptions.targetInstallerTitle || noDebounce)
            ? this.updateInstallOptions(newInstallOptions)
            : this.updateInstallOptionsDebounce(newInstallOptions);
    }
    async onBrowseInstallerClick(_) {
        await offlineInstallerService_1.offlineInstallerService.browse();
    }
    async onCreateInstallerClick(_) {
        if (osService_1.osService.metadata.isAIO && this.props.outdatedVersion) {
            await dialogService_1.dialogService.showOKDialog(translation_1.translation.OFFLINE_INSTALLER__CREATE_INSTALLER__BUTTON, translation_1.translation.OFFLINE_INSTALLER__REPAIR_UNAVAILABLE__MESSAGE, true);
            return;
        }
        let productCollectionResult = session_1.session.getProductCollection();
        this.createInstallerProductsCollection.update(productCollectionResult);
        let newState = { ...Offline.getDefaultState(this.knownInstallers.size > 0), filter: (0, filters_1.getOnlineProductsFilter)() };
        newState.installOptions.installType = types_1.eSoftwareInstallOptions.createInstaller;
        await this.validateAndSetState(newState);
    }
    onToggleDrawer(_) {
        this.toggleDrawer();
    }
    toggleDrawer() {
        this.setState({ ...this.state, showDrawer: !this.state.showDrawer });
    }
    async onInstallersScanned(installers) {
        let newKnownInstallers = [];
        for (let installer of installers) {
            let path = installer.folder;
            if (!this.knownInstallers.has(path)) {
                newKnownInstallers.push(Offline.installerToWrapper(installer, false));
            }
            else {
                let current = this.knownInstallers.get(path);
                if (current.macProducts.count !== installer.macProducts.length ||
                    current.windowsProducts.count !== installer.winProducts.length) {
                    newKnownInstallers.push(Offline.installerToWrapper(installer, current.isActive));
                }
                else {
                    newKnownInstallers.push(current);
                }
            }
        }
        this.knownInstallers.clear();
        for (let newInstaller of newKnownInstallers) {
            let path = newInstaller.installer.folder;
            this.knownInstallers.set(path, newInstaller);
        }
        let newState = { ...this.state };
        if (this.knownInstallers.size > 0) {
            newState.installOptions.installType = types_1.eSoftwareInstallOptions.install;
        }
        else {
            newState = Offline.getDefaultState(false);
        }
        await this.validateAndSetState(newState);
    }
    static installerToWrapper(installer, isActive) {
        let macProducts = new offlineInstallerBrowsableProductCollection_1.OfflineInstallerBrowsableProductCollection(installer, types_2.eOSType.mac);
        let windowsProducts = new offlineInstallerBrowsableProductCollection_1.OfflineInstallerBrowsableProductCollection(installer, types_2.eOSType.windows);
        let isSupported = !(0, common_7.isInstallerNewerThanApp)(installer);
        return {
            isActive: isActive,
            installer: installer,
            macProducts: macProducts,
            windowsProducts: windowsProducts,
            totalProducts: macProducts.count + windowsProducts.count,
            isSupported,
        };
    }
    getActiveInstaller() {
        return [...this.knownInstallers.values()].find(i => i.isActive);
    }
    onColumnHeaderClick(sortType) {
        let newFilter = { ...this.state.offlineInstallerFilter };
        if (newFilter.sorting.sortType !== sortType) {
            newFilter.sorting.sortType = sortType;
        }
        else {
            newFilter.sorting.direction = newFilter.sorting.direction === types_5.eSortDirection.asc ? types_5.eSortDirection.desc : types_5.eSortDirection.asc;
        }
        this.setState({ ...this.state, offlineInstallerFilter: newFilter });
    }
    async toggleSelectAll(installerWrapper) {
        let activeInstaller = this.getActiveInstaller();
        if (!activeInstaller) {
            activeInstaller = this.knownInstallers.get(installerWrapper.installer.folder);
            if (!activeInstaller) {
                logger_1.logger.warn("offline::onSelectAll toggle was called but installer not present", installerWrapper.installer.folder);
                return;
            }
            activeInstaller.isActive = true;
            let products = Offline.getProductsByCurrentOS(activeInstaller);
            if (products) {
                products.selectAllWithCurrentFilter(false);
            }
        }
        else if (activeInstaller.installer.folder === installerWrapper.installer.folder) {
            let products = Offline.getProductsByCurrentOS(activeInstaller);
            if (products) {
                if (products.hasUnselectedWithCurrentFilter()) {
                    products.selectAllWithCurrentFilter(false);
                }
                else {
                    products.unselectAll();
                    activeInstaller.isActive = false;
                }
            }
        }
        else {
        }
        await this.validateAndSetState({ ...this.state });
    }
    async onDrawerProductClick(productCollection, product) {
        let installerWrapper;
        if (!productCollection) {
            return;
        }
        if (this.state.installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller) {
            productCollection = this.createInstallerProductsCollection;
        }
        else {
            let installerWrapper = this.getActiveInstaller();
            if (installerWrapper) {
                productCollection = Offline.getProductsByCurrentOS(installerWrapper);
            }
        }
        productCollection.toggleProductSelection(product, false, true);
        if (installerWrapper) {
            Offline.setAsNotActiveIfNeeded(installerWrapper, productCollection);
        }
        await this.validateAndSetState({ ...this.state });
    }
    async onOfflineProductClick(installerWrapper, product) {
        if (!this.tryMarkAsActiveInstaller(installerWrapper)) {
            return;
        }
        let productsCollection = Offline.getProductsByCurrentOS(installerWrapper);
        productsCollection.toggleProductSelection(product, false, true);
        Offline.setAsNotActiveIfNeeded(installerWrapper, productsCollection);
        await this.validateAndSetState({ ...this.state });
    }
    async onOfflineRelatedProductClick(installerWrapper, product, options) {
        if (!this.tryMarkAsActiveInstaller(installerWrapper)) {
            return;
        }
        let productsCollection = Offline.getProductsByCurrentOS(installerWrapper);
        productsCollection.toggleRelatedProductSelection(product, options);
        Offline.setAsNotActiveIfNeeded(installerWrapper, productsCollection);
        await this.validateAndSetState({ ...this.state });
    }
    static getProductsByCurrentOS(installerWrapper) {
        return osService_1.osService.osType === types_2.eOSType.mac ? installerWrapper.macProducts : installerWrapper.windowsProducts;
    }
    onUnselectAllUpdates() {
    }
    tryMarkAsActiveInstaller(installerWrapper) {
        if (!installerWrapper.isActive) {
            if ([...this.knownInstallers.values()]
                .some(i => i.isActive && i.installer.folder !== installerWrapper.installer.folder)) {
                return false;
            }
            installerWrapper.isActive = true;
        }
        return true;
    }
    static setAsNotActiveIfNeeded(installerWrapper, productsCollection) {
        if (!productsCollection.hasSelected()) {
            installerWrapper.isActive = false;
        }
    }
    async onCreateInstallerGroupClick(group) {
        if (this.state.filter.group === group) {
            return;
        }
        let newFilter = { ...this.state.filter, group: group };
        await this.validateAndSetState({ ...this.state, filter: newFilter });
    }
    async onSessionDataChanged(eventArgs) {
        if (this.state.installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller) {
            let productCollectionResult = session_1.session.getProductCollection();
            this.createInstallerProductsCollection.update(productCollectionResult);
        }
        await this.validateAndSetState({ ...this.state });
    }
    async createInstallerSelectAll(selectAll) {
        if (!selectAll) {
            this.createInstallerProductsCollection.unselectAll();
        }
        else {
            this.createInstallerProductsCollection.selectAllWithCurrentFilter(false);
        }
        await this.validateAndSetState({ ...this.state });
    }
    async onCreateInstallerProductClick(product) {
        let newState = { ...this.state };
        this.createInstallerProductsCollection.toggleProductSelection(product, false, true);
        await this.validateAndSetState(newState);
    }
    async onCreateInstallerRelatedProductClick(product, options) {
        this.createInstallerProductsCollection.toggleRelatedProductSelection(product, options);
        await this.validateAndSetState({ ...this.state });
    }
    onCreateInstallerLicenseClick(product, license) {
    }
    getViewTitle() {
        let result;
        switch (this.state.installOptions.installType) {
            case types_1.eSoftwareInstallOptions.createInstaller:
                result = translation_1.translation.PRODUCTS__OFFLINE__CREATE_AN_OFFLINE_INSTALLER_TITLE;
                break;
            case types_1.eSoftwareInstallOptions.install:
                result = translation_1.translation.PRODUCTS__OFFLINE__INSTALL_FROM_AN_OFFLINE_INSTALLER_TITLE;
                break;
            default:
                result = common_5.MAIN_VIEWS.offline.text;
        }
        return result;
    }
    onReturnToMenu(_) {
        let newState = Offline.getDefaultState(false);
        this.setState(newState);
    }
    onFreeTextChanged(newFreeText) {
        this.props.onFreeTextChanged(newFreeText);
        this.debouncedNarrateSearchResults();
    }
    narrateSearchResults() {
        let message = "";
        let numResults = 0;
        if (this.props.freeText !== "") {
            const filter = { ...this.state.filter, freeText: this.props.freeText };
            const countHits = (productsCollection) => productsCollection.getProducts(filter).forEach(product => product.metadata.filterHit && numResults++);
            if (this.state.installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller) {
                countHits(this.createInstallerProductsCollection);
            }
            else {
                const installers = [...this.knownInstallers.values()];
                installers.forEach(inst => countHits(Offline.getProductsByCurrentOS(inst)));
            }
            message = (0, common_1.phraseSearchResultsNarration)(numResults, translation_1.translation.PRODUCTS__ACCESSIBILITY_ITEM__SINGLE, translation_1.translation.PRODUCTS__ACCESSIBILITY_ITEM__PLURAL, translation_1.translation.GENERAL__NO_RESULTS_FOR_CURRENT_SEARCH__MESSAGE);
        }
        this.setState({ searchBoxAriaLive: message });
    }
}
exports.Offline = Offline;
Offline.contextType = onlineStatusContext_1.OnlineStatusContext;
__decorate([
    decorators_1.bind
], Offline.prototype, "onSelectedInstallerChanged", null);
__decorate([
    decorators_1.bind
], Offline.prototype, "marketingBannersChanged", null);
__decorate([
    componentDecorators_1.stopEvent
], Offline.prototype, "onGoClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Offline.prototype, "onBrowseInstallerClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Offline.prototype, "onCreateInstallerClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Offline.prototype, "onToggleDrawer", null);
__decorate([
    decorators_1.bind
], Offline.prototype, "onInstallersScanned", null);
__decorate([
    decorators_1.bind
], Offline.prototype, "onSessionDataChanged", null);
__decorate([
    componentDecorators_1.stopEvent
], Offline.prototype, "onReturnToMenu", null);
__decorate([
    decorators_1.bind
], Offline.prototype, "onFreeTextChanged", null);
