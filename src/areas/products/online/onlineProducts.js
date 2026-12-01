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
exports.OnlineProducts = void 0;
const React = __importStar(require("react"));
const lodash_1 = require("lodash");
const types_1 = require("../types");
const session_1 = require("../../../session/session");
const types_2 = require("../../../services/async/types");
const common_1 = require("../../../session/common");
const logger_1 = require("../../../services/log/logger");
const osService_1 = require("../../../services/os/osService");
const productsDrawer_1 = require("../drawer/productsDrawer");
const userSettings_1 = require("../../../services/configuration/user/userSettings");
const types_3 = require("../../../services/centralProcesses/types");
const types_4 = require("../../../services/configuration/user/types");
const devicesService_1 = require("../../../services/devices/devicesService");
const dialogService_1 = require("../../../services/dialog/dialogService");
const types_5 = require("../../../services/types");
const translation_1 = require("../../../services/translation/translation");
const header_1 = require("../../shared/controls/header");
const productsHeader_1 = require("../drawer/productsHeader");
const componentDecorators_1 = require("../../shared/componentDecorators");
const decorators_1 = require("../../../services/decorators/decorators");
const productsList_1 = require("./shared/productsList");
const types_6 = require("../../../services/devices/types");
const types_7 = require("../../../session/types");
const types_8 = require("../../shared/types");
const types_9 = require("../../main/types");
const common_2 = require("../../main/common");
const common_3 = require("../common");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const centralErrorCodes_1 = require("../../../services/error/centralErrorCodes");
const common_4 = require("../../shared/drawer/common");
const filters_1 = require("../filters");
const emptyView_1 = require("../../shared/emptyView");
const eventHandler_1 = require("../../../services/async/eventHandler");
const actionFooter_1 = require("../../footer/actionFooter");
const common_5 = require("../../shared/common");
const navigationContext_1 = require("../../contexts/navigationContext");
const utils_1 = require("../../../services/utils");
const onlineSubscriptionReadyProductsCollection_1 = require("./onlineSubscriptionReadyProductsCollection");
const types_10 = require("../../../services/configuration/central/types");
const specialProduct_1 = require("./shared/specialProduct");
const externalLink_1 = require("../../shared/links/externalLink");
const common_6 = require("../../../services/initialization/behaviours/common");
const tour_1 = require("../../tour/tour");
const progress_1 = require("../../dialogs/progress");
const utils_2 = require("../../utils");
const types_11 = require("../../../products/types");
const updatesAvailable_1 = require("../../shared/controls/updatesAvailable");
const personalizedBannerService_1 = require("../../../services/marketing/personalizedBannerService");
const cleanup_1 = require("../../../services/centralProcesses/cleanup");
const appInformationService_1 = require("../../../services/appInformation/appInformationService");
const bannerDrawer_1 = __importDefault(require("../../shared/drawer/bannerDrawer"));
const InstallAndActivateAssistanceMessage_1 = __importDefault(require("./shared/InstallAndActivateAssistanceMessage"));
const installAssitanceMessage_1 = __importDefault(require("./shared/installAssitanceMessage"));
const activateAssistanceMessage_1 = __importDefault(require("./shared/activateAssistanceMessage"));
const classnames_1 = __importDefault(require("classnames"));
const uninstallAssistanceMessage_1 = __importDefault(require("./shared/uninstallAssistanceMessage"));
const DEVICE_RENAME_DEBOUNCE_MS = 1000;
class OnlineProducts extends React.Component {
    constructor(props) {
        super(props);
        this.debouncedNarrateSearchResults = (0, lodash_1.debounce)(this.narrateSearchResults, common_3.SEARCH_RESULTS_NARRATION_DEBOUNCE_MS).bind(this);
        this.productCollection = new onlineSubscriptionReadyProductsCollection_1.OnlineSubscriptionReadyProductsCollection(false);
        this.productCollection.update(session_1.session.getProductCollection());
        this.state = OnlineProducts.getDefaultState();
        this.onDeviceRenamed = (0, lodash_1.debounce)(this.onDeviceRenamed, DEVICE_RENAME_DEBOUNCE_MS).bind(this);
        this.toggleCollapseNotifier = new eventHandler_1.EventHandler();
    }
    static getDefaultState() {
        let maxKnownVersion = session_1.session.getProductCollection()
            .filter(p => p.availability === types_11.eAvailability.external)
            .map(p => p.majorVersion)
            .reduce((maxVersion, version) => maxVersion > version ? maxVersion : version, 0);
        return {
            filter: (0, filters_1.getOnlineProductsFilter)(maxKnownVersion),
            installOptions: {
                installType: userSettings_1.userSettings.advancedMode.remoteAssistance ? types_1.eSoftwareInstallOptions.installRemotely : types_1.eSoftwareInstallOptions.install,
                targetLicenseDeviceID: OnlineProducts.getDefaultTargetDeviceID(),
                targetOS: osService_1.osService.osType,
                setTargetDeviceAsDefault: false,
                createShortcuts: userSettings_1.userSettings.installation.createShortcuts,
                targetPath: {
                    value: "", isValid: false, message: translation_1.translation.PRODUCTS__FOLDER_IS_NOT_WRITABLE_MESSAGE
                },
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
                activatedLicensesIncludedInLink: types_1.eInstallationConfirmationStatus.required,
                otherUpdatesAvailable: types_1.eInstallationConfirmationStatus.notRequired,
                selectAllUpdatesTogether: false,
                activateLicensesOnRemoteMachine: true,
                installAgainIfRelevant: false,
                remoteExecutionOptions: {
                    sampleOptions: types_4.eSampleLibraryOptions.none,
                    executeRemote: true,
                    targetDeviceName: "",
                    timeoutValue: userSettings_1.userSettings.adminMode.linkTimeout
                },
            },
            showDrawer: true,
            remoteUrlProducts: null,
            productsMarketingLinkLarge: "",
            searchBoxAriaLive: ""
        };
    }
    componentDidMount() {
        tour_1.tourService.onTourChangeFilter.subscribe(this.adjustFilterForTour);
        session_1.session.onScanFinish.subscribe(this.onSessionLoadingProducts);
        userSettings_1.userSettings.onChange.subscribe(this.onUserSettingsChanged);
        devicesService_1.devicesService.onPhysicalDevicesChanged.subscribe(this.onConnectedDevicesChanged);
        devicesService_1.devicesService.onDeviceRenamed.subscribe(this.onDeviceRenamed);
        session_1.session.onExternalInstallationRequest.subscribe(this.onExternalInstallationRequest);
        session_1.session.onLogout.subscribe(this.onLogout);
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(this.marketingBannersChanged);
        this.props.onApplyNavigationParams.subscribe(this.applyNavigationParams);
        this.props.onUpdatesAvailable.subscribe(this.handleUpdatesAvailableClick);
    }
    componentWillUnmount() {
        tour_1.tourService.onTourChangeFilter.unsubscribe(this.adjustFilterForTour);
        session_1.session.onScanFinish.unsubscribe(this.onSessionLoadingProducts);
        userSettings_1.userSettings.onChange.unsubscribe(this.onUserSettingsChanged);
        devicesService_1.devicesService.onPhysicalDevicesChanged.unsubscribe(this.onConnectedDevicesChanged);
        devicesService_1.devicesService.onDeviceRenamed.unsubscribe(this.onDeviceRenamed);
        session_1.session.onExternalInstallationRequest.unsubscribe(this.onExternalInstallationRequest);
        session_1.session.onLogout.unsubscribe(this.onLogout);
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribe(this.marketingBannersChanged);
        this.props.onApplyNavigationParams.unsubscribe(this.applyNavigationParams);
    }
    shouldComponentUpdate(nextProps, _nextState, _nextContext) {
        return nextProps.isActive;
    }
    render() {
        if (!session_1.session.currentlyLoggedIn) {
            return React.createElement(emptyView_1.EmptyView, { className: (0, common_2.getViewClassName)(common_2.MAIN_VIEWS.products) });
        }
        let className = (0, classnames_1.default)((0, common_2.getViewClassName)(common_2.MAIN_VIEWS.products), types_1.eSoftwareInstallOptions[this.state.installOptions.installType], { byRemoteUser: !!this.state.remoteUrlProducts }, { drawerShown: this.state.showDrawer }, "hotspotContainer", types_1.eProductsGroupType);
        return React.createElement("div", { className: className, "data-tour-id": common_2.MAIN_VIEWS.products.tourID },
            React.createElement(header_1.Header, { title: translation_1.translation.PRODUCTS__ONLINE__VIEW_TITLE },
                React.createElement(productsHeader_1.ProductsHeader, { freeText: this.props.freeText, searchBoxAriaLive: this.state.searchBoxAriaLive, onFreeTextChanged: this.onFreeTextChanged }),
                React.createElement(updatesAvailable_1.UpdatesAvailable, { onClick: this.handleUpdatesAvailableClick })),
            React.createElement(productsList_1.ProductsList, { productCollection: this.productCollection, allowLicenseSelection: this.shouldHandleLicenses(), filter: this.state.filter, setFilter: filter => this.setFilter(filter), freeText: this.props.freeText, onLegacyProductsFilterClick: () => this.toggleCollapseNotifier.notify(), onTabGroupClick: group => this.onTabGroupClick(group), onFreeTextChanged: this.props.onFreeTextChanged, onToggleSelectAll: selectAll => this.toggleSelectAll(selectAll), onProductClick: product => this.onProductClick(product), onLicenseClick: (product, license) => this.onLicenseClick(product, license), onRelatedProductClick: (product, related) => this.onRelatedProductClick(product, related), installOptions: this.state.installOptions, remoteUrlProducts: this.state.remoteUrlProducts }),
            this.state.filter.group === types_1.eProductsGroupType.myProducts && this.renderWOLM(),
            this.state.showDrawer && this.renderDrawer(),
            this.renderFooter());
    }
    renderDrawer() {
        let selected = this.productCollection.getSelected();
        if (selected.length === 0) {
            return React.createElement(bannerDrawer_1.default, { specialsUri: this.state.productsMarketingLinkLarge, marketingBannerType: common_4.eMarketingBannerType.large });
        }
        return React.createElement(productsDrawer_1.ProductsDrawer, { filter: this.state.filter, setFilter: newFilter => this.setFilter(newFilter), productCollection: this.productCollection, hideActions: !session_1.session.currentlyLoggedIn, onRelatedProductClick: (p, r) => this.onRelatedProductClick(p, r), onProductClick: p => this.onProductClick(p), onUnselectAllUpdates: () => this.onUnselectAllUpdates(), installOptions: this.state.installOptions, onChangeInstallOptions: newInstallOptions => this.updateInstallOptions(newInstallOptions), differentiateUpdates: this.state.differentiateUpdates || this.state.installOptions.selectAllUpdatesTogether, toggleDrawer: () => this.toggleDrawer(), drawerAction: this.getDrawerAction(selected) });
    }
    renderFooter() {
        return React.createElement(actionFooter_1.ActionFooter, { toggleCollapseNotifier: this.toggleCollapseNotifier, parentView: types_9.eMainViewType.products });
    }
    setFilter(newFilter, callback) {
        this.setState({ ...this.state, filter: newFilter }, callback);
    }
    reset() {
        this.productCollection.unselectAll();
        this.setState({ ...OnlineProducts.getDefaultState() }, () => this.props.onFreeTextChanged(undefined));
    }
    getDrawerAction(selectedProducts) {
        let installOptions = this.state.installOptions;
        let hasSelectedItems = selectedProducts.length > 0;
        let goButtonDisabled = !hasSelectedItems || !session_1.session.currentlyLoggedIn;
        let licensesToActivate = this.productCollection.getLicensesToActivate();
        let areLicensesSelected = licensesToActivate.length > 0 && !!installOptions.targetLicenseDeviceID;
        let areFixedLicensesSelected = areLicensesSelected && licensesToActivate.some(l => l.licenseInfo.isFixed);
        let areLicensesNeeded = !selectedProducts.every(p => p.product.isApplication || p.product.isSGApplication);
        let installing = installOptions.installAgainIfRelevant || !areLicensesSelected || !(0, common_3.shouldShowInstallAgain)(installOptions.targetLicenseDeviceID, selectedProducts);
        let allLicenseOnly = selectedProducts.length > 0 && selectedProducts.every(p => p.product.isLicenseOnly);
        let caption = this.getActionCaption(areLicensesSelected, installing);
        let assistanceMessage = null;
        let hasRequiresVmProducts = selectedProducts.some(p => p.product.isVmRequired);
        let hasRequiresAioProducts = selectedProducts.some(p => p.product.isAioRequired);
        let hasAllowedAioProductsOnly = selectedProducts.every(p => p.product.isAioAllowed || p.product.availability === types_11.eAvailability.internal);
        let hasAllowedVenueProductsOnly = selectedProducts.every(p => p.product.isVenueAllowed || p.product.availability === types_11.eAvailability.internal);
        let unsupportedOS = selectedProducts.length > 0 && !(0, common_3.areProductsSystemCompatible)(osService_1.osService.osType, osService_1.osService.osVersion, selectedProducts.map(p => p.product));
        if (!goButtonDisabled && installOptions.installType === types_1.eSoftwareInstallOptions.install && licensesToActivate.length > 0) {
            let device = devicesService_1.devicesService.physicalDevices.find(d => d.id === installOptions.targetLicenseDeviceID);
            if (device) {
                goButtonDisabled = device.status === types_6.eDeviceStatus.unsupportedForActivation;
            }
        }
        if (installOptions.installType !== types_1.eSoftwareInstallOptions.uninstall) {
            if (!goButtonDisabled && installOptions.installType === types_1.eSoftwareInstallOptions.licensesOnly) {
                goButtonDisabled = !areLicensesSelected && selectedProducts.some(p => !p.metadata.activated);
            }
            if (!goButtonDisabled) {
                goButtonDisabled = !(0, common_3.validateInstallOptions)(installOptions, selectedProducts);
            }
            if (!goButtonDisabled) {
                goButtonDisabled = areFixedLicensesSelected && installOptions.fixedLicense !== types_1.eInstallationConfirmationStatus.confirmed;
            }
            if (!goButtonDisabled && installOptions.activateLicensesOnRemoteMachine &&
                installOptions.activatedLicensesIncludedInLink !== types_1.eInstallationConfirmationStatus.confirmed) {
                let installRemotely = installOptions.installType === types_1.eSoftwareInstallOptions.installRemotely;
                goButtonDisabled = installRemotely && this.productCollection.getSelected().some(p => p.metadata.activated);
            }
            if (!goButtonDisabled && unsupportedOS && installOptions.installType === types_1.eSoftwareInstallOptions.install) {
                goButtonDisabled = installOptions.unsupportedOS === types_1.eInstallationConfirmationStatus.required;
            }
            if (!goButtonDisabled) {
                goButtonDisabled = installOptions.otherUpdatesAvailable === types_1.eInstallationConfirmationStatus.required;
            }
            if (!goButtonDisabled && allLicenseOnly) {
                goButtonDisabled = selectedProducts.some(p => p.metadata.activated);
            }
        }
        if ([types_1.eSoftwareInstallOptions.install, types_1.eSoftwareInstallOptions.licensesOnly].includes(installOptions.installType)) {
            if (!goButtonDisabled) {
                goButtonDisabled = (0, utils_2.preventSpecialProductsInstallation)(hasRequiresVmProducts, hasRequiresAioProducts, hasAllowedAioProductsOnly, hasAllowedVenueProductsOnly);
            }
            if (hasSelectedItems) {
                if (areLicensesSelected) {
                    let device = installOptions.targetLicenseDeviceID && devicesService_1.devicesService.physicalDevices.find(d => d.id === installOptions.targetLicenseDeviceID);
                    if (device) {
                        if (installing) {
                            assistanceMessage = React.createElement(InstallAndActivateAssistanceMessage_1.default, { deviceName: devicesService_1.devicesService.getDeviceNickname(device) });
                        }
                        else {
                            assistanceMessage = React.createElement(activateAssistanceMessage_1.default, { deviceName: devicesService_1.devicesService.getDeviceNickname(device) });
                        }
                    }
                }
                if (!assistanceMessage) {
                    assistanceMessage = React.createElement(installAssitanceMessage_1.default, { licensesNeeded: areLicensesNeeded });
                }
            }
            else {
                assistanceMessage = translation_1.translation.PRODUCTS__DRAWER__EMPTY_INSTALL_AND_ACTIVATE_ASSISTANCE_MESSAGE;
            }
        }
        else if (installOptions.installType === types_1.eSoftwareInstallOptions.uninstall) {
            let licensesIncluded = !!installOptions.targetLicenseDeviceID && selectedProducts.some(p => p.metadata.activated);
            let device = (installOptions.targetLicenseDeviceID && installOptions.targetLicenseDeviceID !== common_1.CLOUD_DEVICE.id)
                ? devicesService_1.devicesService.physicalDevices.find(d => d.id === installOptions.targetLicenseDeviceID) : undefined;
            assistanceMessage = React.createElement(uninstallAssistanceMessage_1.default, { licensesIncluded: licensesIncluded, deviceName: device && devicesService_1.devicesService.getDeviceNickname(device) });
        }
        return {
            caption: caption,
            assistanceMessage: assistanceMessage,
            disabled: goButtonDisabled,
            requiresNetworkStatus: types_8.NETWORK_STATUS_ONLINE,
            onClick: (e) => this.onGoClick(e)
        };
    }
    onSessionLoadingProducts(eventArgs) {
        this.productCollection.update(eventArgs.products);
        let newState = { ...this.state, progress: eventArgs, differentiateUpdates: false };
        if ((0, lodash_1.isEmpty)(this.state.installOptions.targetLicenseDeviceID)) {
            newState.installOptions.targetLicenseDeviceID = OnlineProducts.getDefaultTargetDeviceID();
        }
        this.setState(newState);
    }
    async onUnselectAllUpdates() {
        this.productCollection.unselectAllWithUpdates();
        await this.validateAndSetState({ ...this.state,
            installOptions: { ...this.state.installOptions, selectAllUpdatesTogether: false, otherUpdatesAvailable: types_1.eInstallationConfirmationStatus.notRequired }
        });
    }
    onToggleDrawer(_) {
        this.toggleDrawer();
    }
    async changeTabGroup(group, filterPreset) {
        if (group === this.state.filter.group && !filterPreset) {
            return;
        }
        let newFilter = { ...this.state.filter, group: group };
        let newState = this.setUninstallModeState(group === types_1.eProductsGroupType.uninstall, { ...this.state });
        if (newFilter.group === types_1.eProductsGroupType.uninstall || this.state.filter.group === types_1.eProductsGroupType.uninstall) {
            this.productCollection.unselectAll();
        }
        if (filterPreset) {
            const defaultState = OnlineProducts.getDefaultState();
            newFilter = {
                ...newFilter,
                versionOrApplication: {
                    ...newFilter.versionOrApplication,
                    [group]: defaultState.filter.versionOrApplication[filterPreset],
                }
            };
        }
        await this.validateAndSetState({ ...newState, filter: newFilter });
    }
    async onTabGroupClick(group) {
        return this.changeTabGroup(group);
    }
    async onGoClick(_) {
        const { activateLicensesOnRemoteMachine, remoteExecutionOptions, installType } = this.state.installOptions;
        try {
            if (!this.productCollection.hasSelected()) {
                await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.ONLINE_NO_PRODUCTS.userText);
                return;
            }
            else if (installType === types_1.eSoftwareInstallOptions.createInstaller) {
                await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.ONLINE_CREATE_INSTALLER_DEAD_CODE.userText);
                return;
            }
            else if (installType === types_1.eSoftwareInstallOptions.installRemotely) {
                await session_1.session.createRemoteAction(this.productCollection.getSelected().map(p => p.product), this.productCollection.getLicensesToActivate(), activateLicensesOnRemoteMachine, remoteExecutionOptions);
                return;
            }
            let res;
            let installOptions = this.state.installOptions;
            if (installOptions.installType === types_1.eSoftwareInstallOptions.licensesOnly) {
                res = await this.moveLicenses(installOptions);
            }
            else if (installType === types_1.eSoftwareInstallOptions.uninstall) {
                res = await this.uninstall(installOptions);
                logger_1.logger.verbose("OnlineProducts::onGoClick uninstall completed", res);
            }
            else {
                res = await this.install(types_3.eCentralProcessSource.installFromOnline, installOptions);
                logger_1.logger.verbose("OnlineProducts::onGoClick install completed", res);
            }
            if (res.success) {
                this.reset();
                await OnlineProducts.updateUserSettingsIfNeeded(installOptions);
            }
            else {
                logger_1.logger.error("OnlineProducts::onGoClick failure", res.title, res.description);
            }
        }
        catch (err) {
            let unknownVersionID = err.message.includes("unknown versionID");
            let customMessage = unknownVersionID
                ? {
                    title: translation_1.translation.PROGRESS__INSTALLATION_FAILED_TITLE,
                    description: (0, utils_1.stringFormat)(translation_1.translation.INSTALLATION__UNKNOWN_VERSION_ID__ASSISTANCE_MESSAGE, appInformationService_1.appInformationService.name),
                    restartAppRequired: true,
                    canBeCancelled: types_2.eProgressCanBeCancelled.no
                } : null;
            let dialogInfo = {
                title: "", customContentClass: progress_1.Progress, args: [null, true, customMessage],
                className: "progress",
                autoClosing: common_5.eAutoClosing.none,
                closeable: false
            };
            await dialogService_1.dialogService.showDialog(dialogInfo);
            logger_1.logger.error("OnlineProducts::onGoClick failed", types_5.CentralError.parse(err));
            if (unknownVersionID) {
                cleanup_1.Cleanup.clearProductStores();
            }
            await osService_1.osService.closeApp(true);
        }
    }
    async moveLicenses(installOptions) {
        let result = {
            success: false,
            title: "Failed",
            description: "Could not start",
            duration: 0
        };
        let targetDevice = installOptions.targetLicenseDeviceID === common_1.CLOUD_DEVICE.id ? common_1.CLOUD_DEVICE
            : devicesService_1.devicesService.physicalDevices.find(device => device.id === installOptions.targetLicenseDeviceID);
        if (!targetDevice) {
            await dialogService_1.dialogService.showOKDialog("", `Online Products go was clicked 
Manage license option selected and no device selected`);
            logger_1.logger.error("OnlineProducts::moveLicenses error", "Manage license option selected and no device selected");
            return result;
        }
        let licensesToActivate = this.productCollection.getLicensesToActivate();
        if (licensesToActivate.length === 0) {
            await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.ONLINE_MANAGE_LICENSES_NO_TARGET_DEVICE.userText);
            logger_1.logger.error("OnlineProducts::moveLicenses error", "Manage license option selected and no licenses were selected");
            return result;
        }
        return await session_1.session.moveLicenses(licensesToActivate, targetDevice);
    }
    async install(installSource, installOptions) {
        let result = {
            success: false,
            title: "Failed",
            description: "Could not start",
            duration: 0
        };
        let licensesToActivate = this.shouldHandleLicenses() ? this.productCollection.getLicensesToActivate() : [];
        let targetDevice = session_1.session.mainDevice;
        if (!(0, lodash_1.isEmpty)(installOptions.targetLicenseDeviceID) && licensesToActivate.length > 0) {
            if (installOptions.targetLicenseDeviceID !== common_1.CLOUD_DEVICE.id) {
                targetDevice = devicesService_1.devicesService.physicalDevices.find(device => device.id === installOptions.targetLicenseDeviceID);
                if (!targetDevice || targetDevice.status === types_6.eDeviceStatus.readonly) {
                    targetDevice = session_1.session.mainDevice;
                }
                if (!targetDevice) {
                    return result;
                }
            }
            else {
                targetDevice = common_1.CLOUD_DEVICE;
            }
        }
        let productsToInstall = this.productCollection.getProductsToInstall();
        let versionsToUpdate = this.productCollection.hasSelectedUpdates() && !this.productCollection.hasUnselectedUpdates() ? this.productCollection.getVersionsToUpdate() : [];
        let shouldActivateLicenses = !(0, lodash_1.isEmpty)(installOptions.targetLicenseDeviceID) && licensesToActivate.length > 0;
        return await session_1.session.install({
            processSource: shouldActivateLicenses ? types_3.eCentralProcessSource.installAndActivate : installSource, products: productsToInstall, licenses: licensesToActivate,
            shouldActivateLicenses: shouldActivateLicenses,
            source: common_1.CLOUD_DEVICE, target: targetDevice || common_1.DUMMY_DEVICE,
            instrumentDataFolder: installOptions.instrumentsDataFolder.isValid ? installOptions.instrumentsDataFolder.value : userSettings_1.userSettings.installation.instrumentsDataFolder,
            createShortcuts: installOptions.createShortcuts, versionsToUpdate: versionsToUpdate
        });
    }
    async uninstall(installOptions) {
        let result;
        let licensesToDeactivate = this.productCollection.getLicensesToDeactivate();
        let targetDevice = common_1.CLOUD_DEVICE;
        let productsToUninstall = this.productCollection.getProductsToUninstall();
        let shouldDeactivateLicenses = !(0, lodash_1.isEmpty)(installOptions.targetLicenseDeviceID) && licensesToDeactivate.length > 0;
        if (shouldDeactivateLicenses) {
            result = await session_1.session.uninstall(productsToUninstall, types_7.eUninstallOrigin.onlineProducts, [], true, licensesToDeactivate, targetDevice);
        }
        else {
            result = await session_1.session.uninstall(productsToUninstall, types_7.eUninstallOrigin.onlineProducts, [], true);
        }
        return result;
    }
    static async updateUserSettingsIfNeeded(installOptions) {
        let shouldUpdateSettings = false;
        let installation = userSettings_1.userSettings.installation;
        if (installOptions.instrumentsDataFolder.isValid && installOptions.instrumentsDataFolder.value !== userSettings_1.userSettings.installation.instrumentsDataFolder) {
            installation = { ...installation, instrumentsDataFolder: installOptions.instrumentsDataFolder.value };
            shouldUpdateSettings = true;
        }
        if (installOptions.setTargetDeviceAsDefault && installOptions.targetLicenseDeviceID && installOptions.targetLicenseDeviceID !== common_1.CLOUD_DEVICE.id) {
            installation = { ...installation, licenseDevice: installOptions.targetLicenseDeviceID };
            shouldUpdateSettings = true;
        }
        if (shouldUpdateSettings) {
            await userSettings_1.userSettings.update({ installation });
        }
    }
    async onUserSettingsChanged(newUserSettings) {
        let newInstallOptions = { ...this.state.installOptions };
        let changed = false;
        if (newInstallOptions.instrumentsDataFolder.isValid &&
            newInstallOptions.instrumentsDataFolder.value !== newUserSettings.installation.instrumentsDataFolder) {
            newInstallOptions.instrumentsDataFolder = {
                value: newUserSettings.installation.instrumentsDataFolder,
                message: "",
                isValid: true
            };
            changed = true;
        }
        if (newUserSettings.installation.licenseDevice &&
            newInstallOptions.targetLicenseDeviceID !== newUserSettings.installation.licenseDevice &&
            devicesService_1.devicesService.isDeviceConnected(newUserSettings.installation.licenseDevice)) {
            newInstallOptions.targetLicenseDeviceID = newUserSettings.installation.licenseDevice;
            changed = true;
        }
        if (newInstallOptions.createShortcuts !== newUserSettings.installation.createShortcuts) {
            newInstallOptions.createShortcuts = newUserSettings.installation.createShortcuts;
            changed = true;
        }
        if (changed) {
            await this.validateAndSetState({ ...this.state, installOptions: newInstallOptions });
        }
    }
    async onConnectedDevicesChanged(connectedDevices) {
        let changed = false;
        let newInstallOptions = { ...this.state.installOptions };
        if (this.state.installOptions.targetLicenseDeviceID) {
            if (!connectedDevices.some(device => device.id === this.state.installOptions.targetLicenseDeviceID)) {
                newInstallOptions.targetLicenseDeviceID = common_1.DUMMY_DEVICE.id;
                changed = true;
            }
        }
        else {
            let defaultDevice = connectedDevices.find(device => device.id === userSettings_1.userSettings.installation.licenseDevice);
            if (defaultDevice) {
                newInstallOptions.targetLicenseDeviceID = defaultDevice.id;
                changed = true;
            }
        }
        if (changed) {
            await this.validateAndSetState({ ...this.state, installOptions: newInstallOptions });
        }
    }
    onDeviceRenamed(_) {
        this.productCollection.update(session_1.session.getProductCollection());
        this.setState({ ...this.state });
    }
    async updateInstallOptions(newInstallOptions) {
        let hadSelectedItemWithUpdates = this.productCollection.hasSelectedUpdates();
        if (newInstallOptions.selectAllUpdatesTogether) {
            this.toggleAllUpdatesIfNeeded(newInstallOptions.installType, hadSelectedItemWithUpdates);
        }
        try {
            let changes = [...(0, utils_1.flattenObjectDeep)((0, utils_1.diff)(this.state.installOptions, newInstallOptions) || {})].map(kvp => `${kvp[0]}:${kvp[1]}`);
            if (changes.length > 0) {
                logger_1.logger.info(`${this.constructor.name}::updateInstallOptions install options changed`, ...changes?.sort());
            }
        }
        catch (e) {
            logger_1.logger.info(`${this.constructor.name}::updateInstallOptions could not log changes in options changed`);
        }
        await this.validateAndSetState({ ...this.state, installOptions: newInstallOptions });
    }
    static getDefaultTargetDeviceID() {
        let result = userSettings_1.userSettings.installation.licenseDevice;
        if (!(0, lodash_1.isEmpty)(result)) {
            let connected = devicesService_1.devicesService.isDeviceConnected(result);
            if (!connected) {
                result = common_1.DUMMY_DEVICE.id;
            }
        }
        if ((0, lodash_1.isEmpty)(result) || result === common_1.DUMMY_DEVICE.id) {
            if (session_1.session.mainDevice && session_1.session.mainDevice?.status !== types_6.eDeviceStatus.readonly) {
                result = session_1.session.mainDevice.id;
            }
            else {
                result = devicesService_1.devicesService.physicalDevices.find(d => d.status !== types_6.eDeviceStatus.readonly)?.id ?? common_1.DUMMY_DEVICE.id;
            }
        }
        return result;
    }
    toggleDrawer() {
        this.setState({ ...this.state, showDrawer: !this.state.showDrawer });
    }
    shouldHandleLicenses() {
        return [types_1.eSoftwareInstallOptions.licensesOnly, types_1.eSoftwareInstallOptions.install].includes(this.state.installOptions.installType) ||
            (this.state.installOptions.installType === types_1.eSoftwareInstallOptions.installRemotely && this.state.installOptions.activateLicensesOnRemoteMachine);
    }
    async onUpdateButtonClicked(_) {
        await this.handleUpdatesAvailableClick();
    }
    async handleUpdatesAvailableClick() {
        if (!!this.state.remoteUrlProducts) {
            await dialogService_1.dialogService.showOKDialog(translation_1.translation.REMOTE_FINISH_BEFORE_OTHER_ACTION__TITLE, translation_1.translation.REMOTE_FINISH_BEFORE_OTHER_ACTION__MESSAGE, false);
            return;
        }
        this.productCollection.selectAllWithUpdates();
        let newState = { ...this.state, showDrawer: true, differentiateUpdates: true,
            installOptions: { ...this.state.installOptions, otherUpdatesAvailable: types_1.eInstallationConfirmationStatus.notRequired, installType: types_1.eSoftwareInstallOptions.install } };
        await this.validateAndSetState(newState, () => setTimeout(() => document.querySelector(".updatesSummary > .details")?.focus(), 50));
    }
    toggleAllUpdatesIfNeeded(softwareInstallType, selectUpdates) {
        if ([types_1.eSoftwareInstallOptions.createInstaller, types_1.eSoftwareInstallOptions.licensesOnly].includes(softwareInstallType)) {
            return;
        }
        if (selectUpdates) {
            this.productCollection.selectAllWithUpdates();
        }
        else {
            this.productCollection.unselectAllWithUpdates();
        }
    }
    async toggleSelectAll(selectAll) {
        let newState = this.state;
        if (this.state.installOptions.otherUpdatesAvailable !== types_1.eInstallationConfirmationStatus.confirmed) {
            newState.installOptions.otherUpdatesAvailable = types_1.eInstallationConfirmationStatus.notRequired;
        }
        if (!selectAll) {
            this.productCollection.unselectAll();
        }
        else {
            if (!!this.state.remoteUrlProducts) {
                this.productCollection.selectProducts(this.state.remoteUrlProducts);
            }
            else {
                this.productCollection.selectAllWithCurrentFilter(this.shouldHandleLicenses());
            }
        }
        await this.validateAndSetState(newState);
    }
    async onProductClick(product) {
        let newState = { ...this.state };
        let selectDefaultLicense = this.shouldHandleLicenses() && !this.state.remoteUrlProducts;
        if (!!this.state.remoteUrlProducts && !this.isProductInRemoteUrl(product)) {
            return;
        }
        this.productCollection.toggleProductSelection(product, selectDefaultLicense, true);
        if (!!this.state.remoteUrlProducts && product.metadata.selected) {
            let licenseMetadata = this.getSelectedLicenseInRemoteUrl(product);
            if (licenseMetadata) {
                licenseMetadata.selected = true;
            }
        }
        newState = await this.handleUpdatesOnClick(product, newState);
        await this.validateAndSetState(newState);
    }
    async onLicenseClick(product, license) {
        let newState = { ...this.state };
        if (!!this.state.remoteUrlProducts) {
            return;
        }
        if (this.shouldHandleLicenses()) {
            this.productCollection.toggleLicenseSelection(product, license);
        }
        else {
            this.productCollection.toggleProductSelection(product, false, true);
        }
        newState = await this.handleUpdatesOnClick(product, newState);
        await this.validateAndSetState(newState);
    }
    async handleUpdatesOnClick(product, newState) {
        if ((product.metadata.hasBinaryUpdate || product.metadata.hasNewContent) && this.state.installOptions.installType !== types_1.eSoftwareInstallOptions.installRemotely) {
            let hasUnselectedUpdates = this.productCollection.hasUnselectedUpdates();
            if (hasUnselectedUpdates && (this.state.installOptions.otherUpdatesAvailable === types_1.eInstallationConfirmationStatus.notRequired || this.state.installOptions.selectAllUpdatesTogether)) {
                newState.installOptions.otherUpdatesAvailable = types_1.eInstallationConfirmationStatus.required;
            }
            this.productCollection.filterUpdatesInProductSelection();
            if (hasUnselectedUpdates) {
                newState = { ...newState, differentiateUpdates: false };
            }
        }
        if (this.state.installOptions.otherUpdatesAvailable === types_1.eInstallationConfirmationStatus.required && (!this.productCollection.hasUnselectedUpdates() || !this.productCollection.hasSelectedUpdates())) {
            newState.installOptions.otherUpdatesAvailable = types_1.eInstallationConfirmationStatus.notRequired;
        }
        if (this.productCollection.hasUpdates() && !this.productCollection.hasSelectedUpdates()) {
            newState.installOptions.otherUpdatesAvailable = types_1.eInstallationConfirmationStatus.notRequired;
            newState.installOptions.selectAllUpdatesTogether = false;
        }
        return newState;
    }
    async onRelatedProductClick(product, options) {
        if (!product.metadata.selected) {
            await this.onProductClick(product);
            product.metadata.selectedSampleTypes = new Set();
        }
        this.productCollection.toggleRelatedProductSelection(product, options);
        await this.validateAndSetState({ ...this.state });
    }
    async validateAndSetState(newState, callback) {
        if (newState.installOptions.installType !== types_1.eSoftwareInstallOptions.uninstall) {
            if (newState.installOptions.installType !== types_1.eSoftwareInstallOptions.installRemotely && (0, common_3.shouldShowInstallAgain)(newState.installOptions.targetLicenseDeviceID, this.productCollection.getSelected())) {
                newState.installOptions.installType = newState.installOptions.installAgainIfRelevant ? types_1.eSoftwareInstallOptions.install : types_1.eSoftwareInstallOptions.licensesOnly;
            }
            else if (![types_1.eSoftwareInstallOptions.installRemotely, types_1.eSoftwareInstallOptions.createInstaller].includes(newState.installOptions.installType)) {
                newState.installOptions.installType = types_1.eSoftwareInstallOptions.install;
            }
        }
        if ([types_1.eSoftwareInstallOptions.install, types_1.eSoftwareInstallOptions.createInstaller].includes(newState.installOptions.installType)) {
            try {
                newState.installOptions.requireSpaceValidation = await (0, common_3.validateRequiredSpace)(this.productCollection, newState.installOptions);
            }
            catch (e) {
                let parsedError = types_5.CentralError.parse(e);
                logger_1.logger.error(`${this.constructor.name}::validateAndSetState validateAndSetState failed, assuming enough space`, parsedError.message, parsedError.stack);
                newState.installOptions.requireSpaceValidation = { isValid: true, value: { requiredGB: 0, availableGB: 0 } };
            }
        }
        let sessionDeviceID = session_1.session.mainDevice?.id ?? common_1.DUMMY_DEVICE.id;
        if (newState.installOptions.targetLicenseDeviceID && newState.installOptions.targetLicenseDeviceID !== sessionDeviceID && this.productCollection.getLicensesToActivate()
            .some(l => l.licenseInfo.isFixed)) {
            newState.installOptions.targetLicenseDeviceID = sessionDeviceID;
        }
        this.setState(newState, callback);
    }
    getActionCaption(areLicensesSelected, installing) {
        let result;
        let selected = this.productCollection.getSelected();
        let hasUpdates = false;
        let hasInstallations = false;
        let allLicenseOnly = selected.length > 0 && selected.every(p => p.product.isLicenseOnly);
        if (this.state.installOptions.installType === types_1.eSoftwareInstallOptions.uninstall) {
            let shouldDeactivate = !(0, lodash_1.isEmpty)(this.state.installOptions.targetLicenseDeviceID) && selected.some(p => p.metadata.activated);
            result = shouldDeactivate ? translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__UNINSTALL_AND_DEACTIVATE : translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__UNINSTALL;
        }
        else if (allLicenseOnly) {
            result = translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__ACTIVATE;
        }
        else {
            for (let p of selected) {
                if (p.metadata.hasBinaryUpdate) {
                    hasUpdates = true;
                }
                else {
                    hasInstallations = true;
                }
                if (hasUpdates && hasInstallations) {
                    break;
                }
            }
            if (this.state.installOptions.installType === types_1.eSoftwareInstallOptions.installRemotely) {
                result = translation_1.translation.GET_INSTALLATION_LINK_TITLE;
            }
            else if (!installing) {
                result = translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__ACTIVATE;
            }
            else if (hasUpdates && hasInstallations) {
                result = areLicensesSelected ? translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__INSTALL_ACTIVATE_AND_UPDATE : translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__INSTALL_AND_UPDATE;
            }
            else if (hasUpdates) {
                result = areLicensesSelected ? translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__UPDATE_AND_ACTIVATE : translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__UPDATE;
            }
            else {
                result = areLicensesSelected ? translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__INSTALL_AND_ACTIVATE : translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__INSTALL;
            }
        }
        return result;
    }
    async onExternalInstallationRequest(externalRequestInfo) {
        let installDigestedProducts = externalRequestInfo.productsAndLicenses;
        if (installDigestedProducts.products.some(p => ![types_10.eSubscriptionTier.full, types_10.eSubscriptionTier.partial].includes(p.sbsTierType)) ||
            installDigestedProducts.licenses.some(l => ![types_10.eSubscriptionTier.full, types_10.eSubscriptionTier.partial].includes(l.product.sbsTierType))) {
            this.selectProducts(installDigestedProducts);
            this.setState({ ...this.state, remoteUrlProducts: externalRequestInfo.loginChange ? installDigestedProducts : null }, () => this.context?.(common_2.MAIN_VIEWS[common_2.MAIN_VIEWS.products.key]));
            setTimeout(() => this.scrollToSelection(), common_6.RENDER_DEBOUNCE_MS);
        }
    }
    selectProducts(installDigestedProducts, differentiateUpdates = false) {
        this.productCollection.selectProducts(installDigestedProducts);
        if (differentiateUpdates !== this.state.differentiateUpdates) {
            this.setState({ ...this.state, differentiateUpdates: differentiateUpdates });
        }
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
            this.productCollection.getProducts(filter).forEach(product => product.metadata.filterHit && numResults++);
            message = (0, common_3.phraseSearchResultsNarration)(numResults, translation_1.translation.PRODUCTS__ACCESSIBILITY_ITEM__SINGLE, translation_1.translation.PRODUCTS__ACCESSIBILITY_ITEM__PLURAL, translation_1.translation.GENERAL__NO_RESULTS_FOR_CURRENT_SEARCH__MESSAGE);
        }
        this.setState({ searchBoxAriaLive: message });
    }
    async onLogout() {
        this.setState({ ...this.state, remoteUrlProducts: null });
    }
    async applyNavigationParams(action) {
        (0, common_2.handleNavigationParams)(action, types_9.eMainViewType.products, async (params) => {
            let group = params.group;
            if (params.productCodes && params.productCodes.length > 0 && session_1.session.currentlyLoggedIn) {
                if (params.productCodes[0] === types_9.SELECT_UPDATES_AVAILABLE) {
                    await this.onUpdateButtonClicked();
                }
                else {
                    let selectedProducts = this.productCollection.getProductsByCodes(params.productCodes);
                    if (selectedProducts.length > 0) {
                        this.selectProducts({
                            products: selectedProducts.map(p => p.product),
                            licenses: [],
                            selectedSamples: types_4.eSampleLibraryOptions.sd
                        });
                        setTimeout(() => this.scrollToProduct(selectedProducts[0]), common_6.RENDER_DEBOUNCE_MS);
                    }
                    group = types_1.eProductsGroupType.allProducts;
                }
            }
            if (group) {
                await this.changeTabGroup(group, params.filterPreset);
            }
        });
    }
    scrollToProduct(productWithMetadata) {
        document
            .querySelector(`div[data-product="${productWithMetadata.metadata.key}"]`)
            ?.scrollIntoView({ block: "center" });
    }
    scrollToSelection() {
        document.querySelector('div[data-product]:has(.checked)')
            ?.scrollIntoView({ block: "center" });
    }
    renderWOLM() {
        const key = "Waves Online Mastering";
        const commonInfoChildren = React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.PRODUCTS__WAVES_ONLINE_MASTERING__LINK, uri: wavesData_1.wavesData.wavesOnlineMastering });
        const creditsLeft = session_1.session.currentUserDetails?.numberOfMasteringTokens || 0;
        const planName = creditsLeft >= 0 ? translation_1.translation.PRODUCTS__WAVES_ONLINE_MASTERING_STANDARD : translation_1.translation.PRODUCTS__WAVES_ONLINE_MASTERING_PRO;
        const buyCaption = (creditsLeft >= 0)
            ? translation_1.translation.PRODUCTS__WAVES_ONLINE_MASTERING_BUY_MORE__LINK
            : translation_1.translation.PRODUCTS__WAVES_ONLINE_MASTERING_BUY_NOW__LINK;
        let credits;
        if (creditsLeft >= 0) {
            credits = (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__WAVES_ONLINE_MASTERING_CREDIT, creditsLeft.toString());
        }
        else {
            credits = React.createElement(React.Fragment, null,
                React.createElement("span", { className: "unlimited" }, translation_1.translation.PRODUCTS__WAVES_ONLINE_MASTERING_CREDIT_UNLIMITED),
                translation_1.translation.PRODUCTS__WAVES_ONLINE_MASTERING_CREDIT_UNLIMITED_LEFT);
        }
        return React.createElement("div", { className: "onlineMastering" },
            React.createElement("ul", { className: `list productsList focusListContainer`, role: "table" },
                React.createElement("li", { key: key, className: "focusListItemContainer" },
                    React.createElement(specialProduct_1.SpecialProduct, { name: translation_1.translation.PRODUCTS__WAVES_ONLINE_MASTERING, dataAttribute: key, hasImageFileName: true, imageFileName: "waves-online-mastering", commonInfoChildren: commonInfoChildren },
                        React.createElement("div", { className: "status" },
                            React.createElement("span", { className: "planName" }, planName),
                            React.createElement("span", { className: "credits" }, credits),
                            creditsLeft >= 0 && React.createElement(externalLink_1.ExternalLink, { description: buyCaption, uri: wavesData_1.wavesData.wavesOnlineMasteringBuyMore }))))));
    }
    adjustFilterForTour(data) {
        const { filter: repositoryFilter, callback } = data;
        const group = this.state.filter.group;
        repositoryFilter && this.productCollection.filterSelectionByRepository(repositoryFilter);
        this.setFilter({
            ...this.state.filter,
            versionOrApplication: {
                ...this.state.filter.versionOrApplication,
                [group]: repositoryFilter || this.state.filter.versionOrApplication[group]
            }
        }, callback);
    }
    async marketingBannersChanged() {
        let productsMarketingLinkLarge = personalizedBannerService_1.personalizedBannerService.getProductsMarketingLinkLarge();
        this.setState({
            productsMarketingLinkLarge: productsMarketingLinkLarge ?? this.state.productsMarketingLinkLarge
        });
    }
    isProductInRemoteUrl(product) {
        return !!this.state.remoteUrlProducts?.products.some(p => p.serverVersion.versionID === product.metadata.serverVersionID);
    }
    getSelectedLicenseInRemoteUrl(product) {
        return product.metadata.licensesMetadata.find(lm => this.state.remoteUrlProducts?.licenses.some(l => lm.id === l.licenseInfo.id));
    }
    setUninstallModeState(uninstallMode, newState) {
        let installType = uninstallMode
            ? types_1.eSoftwareInstallOptions.uninstall
            : (userSettings_1.userSettings.advancedMode.remoteAssistance ? types_1.eSoftwareInstallOptions.installRemotely : types_1.eSoftwareInstallOptions.install);
        let targetLicenseDeviceID = uninstallMode ? common_1.CLOUD_DEVICE.id : OnlineProducts.getDefaultTargetDeviceID();
        if (this.state.installOptions.installType !== installType) {
            return { ...newState, installOptions: { ...newState.installOptions, installType, targetLicenseDeviceID } };
        }
        return newState;
    }
}
exports.OnlineProducts = OnlineProducts;
OnlineProducts.contextType = navigationContext_1.NavigationContext;
__decorate([
    decorators_1.bind
], OnlineProducts.prototype, "onSessionLoadingProducts", null);
__decorate([
    componentDecorators_1.stopEvent
], OnlineProducts.prototype, "onToggleDrawer", null);
__decorate([
    decorators_1.bind
], OnlineProducts.prototype, "onUserSettingsChanged", null);
__decorate([
    decorators_1.bind
], OnlineProducts.prototype, "onConnectedDevicesChanged", null);
__decorate([
    componentDecorators_1.stopEvent
], OnlineProducts.prototype, "onUpdateButtonClicked", null);
__decorate([
    decorators_1.bind
], OnlineProducts.prototype, "handleUpdatesAvailableClick", null);
__decorate([
    decorators_1.bind
], OnlineProducts.prototype, "onExternalInstallationRequest", null);
__decorate([
    decorators_1.bind
], OnlineProducts.prototype, "onFreeTextChanged", null);
__decorate([
    decorators_1.bind
], OnlineProducts.prototype, "onLogout", null);
__decorate([
    decorators_1.bind
], OnlineProducts.prototype, "applyNavigationParams", null);
__decorate([
    decorators_1.bind
], OnlineProducts.prototype, "adjustFilterForTour", null);
__decorate([
    decorators_1.bind
], OnlineProducts.prototype, "marketingBannersChanged", null);
