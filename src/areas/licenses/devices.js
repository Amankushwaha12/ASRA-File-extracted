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
exports.Devices = void 0;
const React = __importStar(require("react"));
const lodash_1 = require("lodash");
const header_1 = require("../shared/controls/header");
const session_1 = require("../../session/session");
const device_1 = require("./device");
const browsableDeviceCollection_1 = require("./browsableDeviceCollection");
const devicesDrawer_1 = require("./devicesDrawer");
const types_1 = require("./types");
const common_1 = require("./common");
const translation_1 = require("../../services/translation/translation");
const types_2 = require("../shared/types");
const devicesHeader_1 = require("./devicesHeader");
const common_2 = require("../../session/common");
const componentDecorators_1 = require("../shared/componentDecorators");
const userSettings_1 = require("../../services/configuration/user/userSettings");
const dialogService_1 = require("../../services/dialog/dialogService");
const devicesService_1 = require("../../services/devices/devicesService");
const types_3 = require("../../services/devices/types");
const logger_1 = require("../../services/log/logger");
const types_4 = require("../../services/types");
const selectionList_1 = require("../shared/list/selectionList");
const scrollbar_1 = __importDefault(require("../shared/controls/scrollbar"));
const centralErrorCodes_1 = require("../../services/error/centralErrorCodes");
const common_3 = require("../shared/drawer/common");
const common_4 = require("../main/common");
const productTypeFilter_1 = require("../shared/productTypeFilter");
const utils_1 = require("../../services/utils");
const licenseReport_1 = require("../../services/csv/licenseReport");
const common_5 = require("../../services/version/common");
const actionFooter_1 = require("../footer/actionFooter");
const types_5 = require("../main/types");
const decorators_1 = require("../../services/decorators/decorators");
const types_6 = require("../../services/configuration/user/types");
const types_7 = require("../products/types");
const navigationContext_1 = require("../contexts/navigationContext");
const eventHandler_1 = require("../../services/async/eventHandler");
const utils_2 = require("../utils");
const types_8 = require("../../products/types");
const common_6 = require("../../services/initialization/behaviours/common");
const osService_1 = require("../../services/os/osService");
const updatesAvailable_1 = require("../shared/controls/updatesAvailable");
const personalizedBannerService_1 = require("../../services/marketing/personalizedBannerService");
const common_7 = require("../products/common");
const columnHeader_1 = __importDefault(require("../shared/controls/columnHeader"));
const bannerDrawer_1 = __importDefault(require("../shared/drawer/bannerDrawer"));
const csvExportIcon_1 = __importDefault(require("../shared/icons/csvExportIcon"));
const noConnectedDevices_1 = __importDefault(require("./noConnectedDevices"));
const emptyLicenses_1 = __importDefault(require("../shared/list/emptyLicenses"));
const classnames_1 = __importDefault(require("classnames"));
class Devices extends React.Component {
    constructor(props) {
        super(props);
        this.debouncedNarrateSearchResults = (0, lodash_1.debounce)(this.narrateSearchResults, common_7.SEARCH_RESULTS_NARRATION_DEBOUNCE_MS).bind(this);
        this.selectionUpdated = new eventHandler_1.EventHandler();
        this.state = Devices.getDefaultState();
    }
    static getDefaultState() {
        let deviceCollection = new browsableDeviceCollection_1.BrowsableDeviceCollection();
        let filter = { ...common_1.DEFAULT_DEVICES_VIEW_FILTER };
        deviceCollection.update(session_1.session.getProductCollection());
        if (session_1.session.metadata.hasNotActivated) {
            filter = { ...filter, group: types_1.eDeviceGroupTypes.cloud };
        }
        return {
            filter: filter,
            deviceCollection: deviceCollection,
            showDrawer: true,
            targetDeviceID: Devices.getDefaultTargetDeviceID(filter.group),
            prevTargetDeviceID: "",
            recoverConfirmed: false,
            fixedLicensesConfirmed: false,
            duplicateLicensesConfirmed: false,
            remoteOptions: {
                executeRemote: true,
                installationType: userSettings_1.userSettings.advancedMode.remoteAssistance ? types_7.eSoftwareInstallOptions.installRemotely : types_7.eSoftwareInstallOptions.licensesOnly,
                targetDeviceName: "",
                timeoutValue: userSettings_1.userSettings.adminMode.linkTimeout
            },
            remoteUrlInfo: null,
            licensesMarketingLinkLarge: "",
            searchBoxAriaLive: ""
        };
    }
    componentDidMount() {
        session_1.session.onScanFinish.subscribe(this.onSessionLoadingProducts);
        devicesService_1.devicesService.onPhysicalDevicesChanged.subscribe(this.onConnectedDevicesChanged);
        userSettings_1.userSettings.onChange.subscribe(this.onUserSettingsChanged);
        session_1.session.onExternalActivationRequest.subscribe(this.onExternalActivationRequest);
        session_1.session.onExternalDeactivationRequest.subscribe(this.onExternalDeactivationRequest);
        session_1.session.onLogout.subscribe(this.onLogout);
        this.props.onApplyNavigationParams.subscribe(this.onApplyNavigationParams);
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(this.marketingBannersChanged);
    }
    componentWillUnmount() {
        session_1.session.onScanFinish.unsubscribe(this.onSessionLoadingProducts);
        devicesService_1.devicesService.onPhysicalDevicesChanged.unsubscribe(this.onConnectedDevicesChanged);
        userSettings_1.userSettings.onChange.unsubscribe(this.onUserSettingsChanged);
        session_1.session.onExternalActivationRequest.unsubscribe(this.onExternalActivationRequest);
        session_1.session.onExternalDeactivationRequest.unsubscribe(this.onExternalDeactivationRequest);
        session_1.session.onLogout.unsubscribe(this.onLogout);
        this.props.onApplyNavigationParams.unsubscribe(this.onApplyNavigationParams);
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribe(this.marketingBannersChanged);
    }
    shouldComponentUpdate(nextProps, _nextState) {
        return nextProps.isActive;
    }
    async onExternalActivationRequest(externalRequestInfo) {
        await this.onExternalRequest(externalRequestInfo.licenses, common_2.CLOUD_DEVICE.id, types_1.eDeviceGroupTypes.cloud, externalRequestInfo.loginChange);
    }
    async onExternalDeactivationRequest(externalRequestInfo) {
        const licenses = externalRequestInfo.licenses;
        const targetDevices = this.getTargetDevices();
        const allLicenses = this.state.deviceCollection.getAllLicenses();
        const licensesFound = licenses.filter(licenseID => allLicenses.find(l => l.id === licenseID && targetDevices.find(d => d.id === l.deviceID)?.type === types_3.eDeviceType.computer));
        const licensesNotFound = licenses
            .filter(licenseID => !licensesFound.includes(licenseID))
            .map(licenseID => allLicenses.find(l => l.id === licenseID));
        const deviceID = this.state.deviceCollection.getAllLicenses().find(l => l.id === licenses[0])?.deviceID;
        if (licensesNotFound.length > 0) {
            let productNames = licensesNotFound.map(l => `"${l?.product.name || ""}"`).join(', ');
            logger_1.logger.error(`Devices::onExternalDeactivationRequest cannot find licenses on device with ID "${licensesNotFound[0].deviceID}" for products "${productNames}`);
            await dialogService_1.dialogService.showOKDialog(translation_1.translation.DEVICES__REMOTE_DEACTIVATION_DEVICE_NOT_FOUND_TITLE, translation_1.translation.DEVICES__REMOTE_DEACTIVATION_DEVICE_NOT_FOUND_TEXT, true);
            await osService_1.osService.closeApp(false);
            return;
        }
        await this.onExternalRequest(licenses, deviceID, types_1.eDeviceGroupTypes.connected, externalRequestInfo.loginChange);
    }
    async onExternalRequest(licenses, deviceID, tab, loginChange) {
        this.context?.(common_4.MAIN_VIEWS[common_4.MAIN_VIEWS.licenses.key]);
        this.changeDeviceType(tab, () => {
            this.state.deviceCollection.unselectAll();
            this.state.deviceCollection.toggleAllLicenseSelection(licenses, deviceID);
            this.selectionUpdated.notify();
            this.setState({ ...this.state, remoteUrlInfo: loginChange ? { licenses, deviceID } : null });
            setTimeout(() => this.scrollToSelection(), common_6.RENDER_DEBOUNCE_MS);
        });
    }
    scrollToSelection() {
        document.querySelector('div[data-license-product]:has(.checked)')
            ?.scrollIntoView({ block: "center" });
    }
    async onLogout() {
        this.setState({ ...this.state, remoteUrlInfo: null });
    }
    render() {
        let loggedIn = session_1.session.currentlyLoggedIn;
        let drawerShown = this.state.showDrawer;
        let className = (0, classnames_1.default)((0, common_4.getViewClassName)(common_4.MAIN_VIEWS.licenses), { drawerShown }, "hotspotContainer", { byRemoteUser: !!this.state.remoteUrlInfo });
        let sorting = this.state.filter.sorting;
        let deviceActionType = Devices.getActionFromFilter(this.state.filter);
        let filter = { ...this.state.filter, freeText: this.props.freeText };
        let devices = this.state.deviceCollection.getDevices(filter);
        let isCloud = this.state.filter.group === types_1.eDeviceGroupTypes.cloud;
        let licensesFilter = this.state.deviceCollection.getRepositoryFilter(filter.group);
        let tabs = this.renderTabs(licensesFilter);
        let isEmpty = this.isEmptyWithCurrentFilter(devices);
        return React.createElement("div", { className: className, "data-tour-id": common_4.MAIN_VIEWS.licenses.tourID },
            React.createElement(header_1.Header, { title: common_4.MAIN_VIEWS.licenses.text },
                React.createElement(devicesHeader_1.DevicesHeader, { onFreeTextChanged: this.onFreeTextChanged, freeText: this.props.freeText, searchBoxAriaLive: this.state.searchBoxAriaLive }),
                React.createElement(updatesAvailable_1.UpdatesAvailable, { onClick: this.props.onUpdatesAvailableClick })),
            tabs,
            React.createElement(scrollbar_1.default, null, this.renderMainContent(sorting, devices, deviceActionType, loggedIn, isCloud)),
            isEmpty && React.createElement(emptyLicenses_1.default, null),
            drawerShown && this.renderDrawer(deviceActionType, loggedIn),
            this.renderFooter());
    }
    renderMainContent(sorting, devices, deviceActionType, loggedIn, isCloud) {
        if (this.state.filter.group === types_1.eDeviceGroupTypes.connected && devicesService_1.devicesService.physicalDevices.length === 0) {
            return React.createElement(noConnectedDevices_1.default, null);
        }
        return React.createElement(React.Fragment, null,
            React.createElement("div", { key: "headers", className: "headers" }, this.renderHeaders(sorting.sortType, sorting.direction)),
            this.renderDevices(devices, deviceActionType, loggedIn, isCloud));
    }
    renderTabs(deviceRepositoryFilter) {
        let devices = this.state.deviceCollection.getAll();
        let deviceGroups = Devices.getAvailableDevicesGroups(devices);
        let deviceTypeFilter = [];
        for (let groupKey of deviceGroups) {
            let selected = this.state.filter.group === groupKey;
            deviceTypeFilter.push({
                caption: common_1.DEVICE_GROUP_NAMES_HELPER[groupKey],
                classes: selected ? "hotspotItem" : "",
                value: groupKey,
                selected: selected,
                accessibility: { role: "tab", label: common_1.DEVICE_GROUP_NAMES_HELPER[groupKey] }
            });
        }
        return React.createElement("div", { className: "tabs" },
            React.createElement(selectionList_1.SelectionList, { items: deviceTypeFilter, focusListContainer: true, onSelectionChanged: dt => this.onDeviceTypeClick(dt) }),
            session_1.session.currentlyLoggedIn && React.createElement(csvExportIcon_1.default, { onClick: e => this.onCsvExportClick(e) }),
            React.createElement(productTypeFilter_1.ProductTypeFilter, { majorVersionFilter: this.state.filter, setFilter: (newFilter) => this.setFilter(newFilter), showSoundGridApplications: deviceRepositoryFilter.showSoundGridApplications, showPluginSubscriptions: deviceRepositoryFilter.showPluginSubscriptions, showPlugins: deviceRepositoryFilter.showPlugins, showApplicationSubscriptions: deviceRepositoryFilter.showApplicationSubscriptions, showUpdates: false, showMainLicenses: deviceRepositoryFilter.showMainLicenses, showSecondLicenses: deviceRepositoryFilter.showSecondLicenses, accessibility: { label: translation_1.translation.DEVICES__FILTER_TITLE__ACCESSIBILITY }, classes: "licensesFilters" }));
    }
    renderDevices(devices, deviceActionType, canEditName, isCloud) {
        const className = `list devicesList focusListContainer${(isCloud) ? ' cloud' : ''}`;
        return React.createElement("ul", { className: className, role: "table", "aria-label": (0, utils_1.stringFormat)(translation_1.translation.GENERAL__LIST_TITLE__ACCESSIBILITY, common_1.DEVICE_GROUP_NAMES_HELPER[this.state.filter.group]) }, devices.map(device => {
            const remoteUrlLicenses = (this.state.remoteUrlInfo?.deviceID === device.id) ? this.state.remoteUrlInfo.licenses : [];
            return React.createElement("li", { key: device.id, hidden: this.shouldHideDevice(device), className: "focusListItemContainer" },
                React.createElement(device_1.Device, { key: device.id, filter: this.state.filter, sortType: this.state.filter.sorting.sortType, canEditDeviceNickname: canEditName, deviceMetaData: device, action: deviceActionType, freeText: this.props.freeText, selectionUpdated: this.selectionUpdated, onFreeTextChanged: this.props.onFreeTextChanged, onDeviceClick: () => this.onDeviceClick(device), onDeviceLicenseClick: (d, l) => this.onDeviceLicenseClick(d, l), remoteUrlLicenses: remoteUrlLicenses }));
        }));
    }
    renderDrawer(deviceActionType, loggedIn) {
        if (!loggedIn || !this.state.deviceCollection.hasSelected()) {
            return React.createElement(bannerDrawer_1.default, { specialsUri: this.state.licensesMarketingLinkLarge, marketingBannerType: common_3.eMarketingBannerType.large });
        }
        let possibleTargetDevice = this.getTargetDevices();
        let targetDeviceLicenses = (this.state.remoteOptions.installationType === types_7.eSoftwareInstallOptions.installRemotely)
            ? [] : this.state.deviceCollection.getActivatedLicensesOnTargetDevice(this.state.targetDeviceID);
        let hasDuplicated = (0, common_1.hasDuplicatedLicense)(this.state.deviceCollection.getSelected(), targetDeviceLicenses);
        let showAdminMode = userSettings_1.userSettings.advancedMode.remoteAssistance && [types_1.eDeviceGroupTypes.cloud, types_1.eDeviceGroupTypes.disconnected].includes(this.state.filter.group);
        return React.createElement(devicesDrawer_1.DevicesDrawer, { deviceCollection: this.state.deviceCollection, drawerAction: this.getDrawerAction(deviceActionType, hasDuplicated), deviceActionType: deviceActionType, onToggleDrawer: e => this.onToggleDrawer(e), targetDeviceID: this.state.targetDeviceID, onTargetDeviceChanged: device => this.onTargetDeviceChanged(device), onRemoteInstallationChange: (newRemoteOption) => this.onRemoteInstallationChange(newRemoteOption), onLicenseClick: license => this.onToggleLicense(license), recoverConfirmed: this.state.recoverConfirmed, onRecoverConfirm: () => this.onConfirmKey("recoverConfirmed"), fixedLicensesConfirmed: this.state.fixedLicensesConfirmed, onFixedLicensesConfirm: () => this.onConfirmKey("fixedLicensesConfirmed"), duplicateLicensesConfirmed: this.state.duplicateLicensesConfirmed, onDuplicateLicensesConfirm: () => this.onConfirmKey("duplicateLicensesConfirmed"), hasDuplicated: hasDuplicated, targetDevices: possibleTargetDevice, showCloudDevice: this.state.filter.group !== types_1.eDeviceGroupTypes.cloud, showAdminMode: showAdminMode, remoteOptions: {
                executeRemote: this.state.remoteOptions.executeRemote,
                installationType: this.state.remoteOptions.installationType,
                targetDeviceName: this.state.remoteOptions.targetDeviceName,
                timeoutValue: this.state.remoteOptions.timeoutValue
            } });
    }
    renderHeaders(sortBy, sortDirection) {
        return React.createElement("div", { className: "deviceHeaders" },
            this.state.filter.group !== types_1.eDeviceGroupTypes.cloud &&
                React.createElement(columnHeader_1.default, { className: "name", caption: translation_1.translation.DEVICES__NAME_COLUMN_HEADER, active: sortBy === types_1.eDeviceViewSortType.name, sortDirection: sortDirection, onClick: () => this.onDeviceHeaderClick(types_1.eDeviceViewSortType.name) }),
            React.createElement(columnHeader_1.default, { className: "licenses", caption: translation_1.translation.DEVICES__COLUMN_HEADER, active: sortBy === types_1.eDeviceViewSortType.licenseCount, sortDirection: sortDirection, onClick: () => this.onDeviceHeaderClick(types_1.eDeviceViewSortType.licenseCount) }),
            React.createElement(columnHeader_1.default, { className: "licenseWarranty", caption: translation_1.translation.DEVICES__LICENSE_WARRANTY_COLUMN_HEADER, active: sortBy === types_1.eDeviceViewSortType.licenseWarranty, sortDirection: sortDirection, onClick: () => this.onDeviceHeaderClick(types_1.eDeviceViewSortType.licenseWarranty) }));
    }
    renderFooter() {
        return React.createElement(actionFooter_1.ActionFooter, { parentView: types_5.eMainViewType.licenses, recoverNotice: this.state.filter.group === types_1.eDeviceGroupTypes.disconnected });
    }
    getDrawerAction(deviceActionType, hasDuplicated) {
        let caption = translation_1.translation.DEVICES__ACTION_TITLE__ACTIVATE;
        let selectedLicenses = this.state.deviceCollection.getSelected();
        let noSelectedLicenses = selectedLicenses.length === 0;
        let goButtonDisabled = !session_1.session.currentlyLoggedIn || noSelectedLicenses;
        let assistanceMessage = "";
        let device = devicesService_1.devicesService.physicalDevices.find(d => d.id == this.state.targetDeviceID);
        let hasRequiresVmProducts = selectedLicenses.some(l => l.product.isVmRequired);
        let hasRequiresAioProducts = selectedLicenses.some(l => l.product.isAioRequired);
        let hasAllowedAioProductsOnly = selectedLicenses.every(l => l.product.isAioAllowed || l.product.availability === types_8.eAvailability.internal || l.product.isBundle);
        let hasAllowedVenueProductsOnly = selectedLicenses.every(l => l.product.isVenueAllowed || l.product.availability === types_8.eAvailability.internal || l.product.isBundle);
        if (!goButtonDisabled) {
            goButtonDisabled = (0, lodash_1.isEmpty)(this.state.targetDeviceID) ||
                (this.state.targetDeviceID !== common_2.CLOUD_DEVICE.id && !devicesService_1.devicesService.isDeviceConnected(this.state.targetDeviceID)) ||
                (device?.status === types_3.eDeviceStatus.unsupportedForActivation);
        }
        if (!goButtonDisabled && deviceActionType === types_1.eDeviceActionType.recover) {
            goButtonDisabled = !this.state.recoverConfirmed && this.state.remoteOptions.installationType !== types_7.eSoftwareInstallOptions.installRemotely;
        }
        if (!goButtonDisabled && deviceActionType === types_1.eDeviceActionType.activate) {
            goButtonDisabled = selectedLicenses.some(l => l.isFixed) && (!this.state.fixedLicensesConfirmed);
        }
        if (!goButtonDisabled && hasDuplicated && !(0, lodash_1.isEmpty)(this.state.targetDeviceID) && this.state.targetDeviceID !== common_2.CLOUD_DEVICE.id) {
            goButtonDisabled = !this.state.duplicateLicensesConfirmed;
        }
        if (!goButtonDisabled && this.state.remoteOptions.installationType === types_7.eSoftwareInstallOptions.installRemotely && deviceActionType === types_1.eDeviceActionType.deactivate) {
            goButtonDisabled = this.state.deviceCollection.getSelectedDeviceIDs().length > 1;
        }
        if (this.state.remoteOptions.installationType === types_7.eSoftwareInstallOptions.installRemotely && deviceActionType === types_1.eDeviceActionType.deactivate) {
            caption = translation_1.translation.GET_DEACTIVATION_LINK_TITLE;
        }
        else if (deviceActionType === types_1.eDeviceActionType.recover) {
            caption = translation_1.translation.DEVICES__ACTION_TITLE__RECOVER;
        }
        else if (this.state.targetDeviceID === common_2.CLOUD_DEVICE.id) {
            caption = translation_1.translation.DEVICES__ACTION_TITLE__DEACTIVATE;
        }
        else if (this.areRemoteOptionsVisible()) {
            caption = translation_1.translation.GET_ACTIVATION_LINK_TITLE;
        }
        if (deviceActionType === types_1.eDeviceActionType.activate) {
            if (!goButtonDisabled && this.state.targetDeviceID !== common_2.CLOUD_DEVICE.id) {
                goButtonDisabled = (0, utils_2.preventSpecialProductsInstallation)(hasRequiresVmProducts, hasRequiresAioProducts, hasAllowedAioProductsOnly, hasAllowedVenueProductsOnly);
                assistanceMessage = "";
            }
            if (goButtonDisabled) {
            }
            else if (this.state.targetDeviceID === common_2.CLOUD_DEVICE.id) {
                assistanceMessage = (0, utils_1.stringFormat)(translation_1.translation.DEVICES__DRAWER__DEACTIVATE_ASSISTANCE_MESSAGE);
            }
            else if (this.state.remoteOptions.installationType === types_7.eSoftwareInstallOptions.installRemotely) {
                assistanceMessage = translation_1.translation.DEVICES__DRAWER__REMOTE_ACTIVATE_ASSISTANCE_MESSAGE;
            }
            else {
                assistanceMessage = (0, utils_1.stringFormat)(translation_1.translation.DEVICES__DRAWER__ACTIVATE_ASSISTANCE_MESSAGE, device.name);
            }
        }
        if (this.state.remoteOptions.installationType === types_7.eSoftwareInstallOptions.installRemotely && deviceActionType === types_1.eDeviceActionType.deactivate) {
            assistanceMessage = translation_1.translation.DEVICES__DRAWER__REMOTE_DEACTIVATE_ASSISTANCE_MESSAGE;
        }
        else if (deviceActionType === types_1.eDeviceActionType.recover) {
            assistanceMessage = (device) ? (0, utils_1.stringFormat)(translation_1.translation.DEVICES__DRAWER__RECOVER_AND_ACTIVATE_ASSISTANCE_MESSAGE, device.name) : translation_1.translation.DEVICES__DRAWER__RECOVER_ASSISTANCE_MESSAGE;
        }
        return {
            caption: caption,
            assistanceMessage: assistanceMessage,
            disabled: goButtonDisabled,
            requiresNetworkStatus: types_2.NETWORK_STATUS_ONLINE,
            onClick: (e) => this.onGoClick(e)
        };
    }
    static getAvailableDevicesGroups(devices) {
        let result = new Set([types_1.eDeviceGroupTypes.connected]);
        for (let device of devices) {
            let groupKey;
            if (device.id === common_2.CLOUD_DEVICE.id) {
                if (!session_1.session.metadata.hasNotActivated) {
                    continue;
                }
                groupKey = types_1.eDeviceGroupTypes.cloud;
            }
            else if (!device.connected) {
                groupKey = types_1.eDeviceGroupTypes.disconnected;
            }
            else {
                groupKey = types_1.eDeviceGroupTypes.connected;
            }
            if (!result.has(groupKey)) {
                result.add(groupKey);
            }
        }
        return [...result.values()].sort();
    }
    validateAndSetState(newState, callback) {
        if (this.state.filter.group === types_1.eDeviceGroupTypes.cloud && this.state.targetDeviceID !== session_1.session.mainDevice?.id &&
            this.state.deviceCollection.areFixedLicensesSelected()) {
            newState = { ...newState, targetDeviceID: session_1.session.mainDevice?.id ?? common_2.DUMMY_DEVICE.id };
        }
        else if (newState.targetDeviceID !== common_2.CLOUD_DEVICE.id && !devicesService_1.devicesService.physicalDevices.some(d => d.id === newState.targetDeviceID)) {
            newState = { ...newState, targetDeviceID: session_1.session.mainDevice?.id ?? common_2.DUMMY_DEVICE.id };
        }
        this.setState(newState, callback);
    }
    onSessionLoadingProducts(sessionProductData) {
        let newState = { ...this.state, action: types_1.eDeviceActionType.none };
        newState.deviceCollection.update(sessionProductData.products);
        if (!session_1.session.currentlyLoggedIn) {
            newState.deviceCollection.unselectAll();
        }
        if (newState.filter.group === types_1.eDeviceGroupTypes.disconnected && !session_1.session.metadata.hasDisconnected) {
            newState = { ...newState, filter: { ...this.state.filter, group: types_1.eDeviceGroupTypes.cloud } };
        }
        if (newState.filter.group === types_1.eDeviceGroupTypes.cloud && !session_1.session.metadata.hasNotActivated) {
            newState = { ...newState, filter: { ...this.state.filter, group: types_1.eDeviceGroupTypes.connected } };
        }
        if (session_1.session.currentlyLoggedIn && newState.filter.group === types_1.eDeviceGroupTypes.connected && newState.targetDeviceID === session_1.session.mainDevice?.id) {
            newState = { ...newState, targetDeviceID: Devices.getDefaultTargetDeviceID(newState.filter.group) };
        }
        this.validateAndSetState(newState);
    }
    onDeviceClick(device) {
        let showDrawer = this.state.showDrawer;
        let targetDeviceID = this.state.targetDeviceID;
        let areFixedLicensesSelected = this.state.deviceCollection.areFixedLicensesSelected();
        logger_1.logger.info(`Devices::onDeviceClick device ${device?.id ?? "N/A"} was toggled`);
        if (!!this.state.remoteUrlInfo) {
            if (this.isDeviceInRemoteUrl(device)) {
                if (this.state.deviceCollection.getSelected().length === this.state.remoteUrlInfo?.licenses.length) {
                    this.state.deviceCollection.unselectAll();
                }
                else {
                    this.state.deviceCollection.unselectAll();
                    this.state.deviceCollection.toggleAllLicenseSelection(this.state.remoteUrlInfo.licenses, device.id);
                }
            }
        }
        else {
            this.state.deviceCollection.toggleDeviceSelection(device);
        }
        this.handleTargetDeviceAndDrawerThanValidateAndSetState(targetDeviceID, showDrawer, areFixedLicensesSelected);
    }
    onRemoteInstallationChange(newRemoteInstallationValue) {
        let targetDeviceID = (this.state.filter.group === types_1.eDeviceGroupTypes.disconnected && newRemoteInstallationValue.installationType === types_7.eSoftwareInstallOptions.installRemotely)
            ? common_2.CLOUD_DEVICE.id
            : this.state.targetDeviceID;
        this.validateAndSetState({ ...this.state, targetDeviceID, remoteOptions: newRemoteInstallationValue });
    }
    handleTargetDeviceAndDrawerThanValidateAndSetState(targetDeviceID, showDrawer, wereFixedLicensesSelected) {
        let selectedDevices = this.state.deviceCollection.getDevicesWithSelectedLicenses();
        let movableTargetDeviceID = this.state.prevTargetDeviceID;
        if (selectedDevices.some(s => s.id === targetDeviceID)) {
            targetDeviceID = common_2.DUMMY_DEVICE.id;
        }
        if (this.state.filter.group === types_1.eDeviceGroupTypes.cloud) {
            let areFixedLicensesSelected = this.state.deviceCollection.areFixedLicensesSelected();
            if (wereFixedLicensesSelected && !areFixedLicensesSelected) {
                targetDeviceID = this.state.prevTargetDeviceID;
                movableTargetDeviceID = "";
            }
            else if (!wereFixedLicensesSelected && areFixedLicensesSelected) {
                movableTargetDeviceID = this.state.targetDeviceID;
            }
        }
        showDrawer = showDrawer || selectedDevices.length > 0;
        this.validateAndSetState({ ...this.state, showDrawer, targetDeviceID, prevTargetDeviceID: movableTargetDeviceID });
    }
    async onDeviceLicenseClick(device, license) {
        let showDrawer = this.state.showDrawer;
        let targetDeviceID = this.state.targetDeviceID;
        let deviceActionType = Devices.getActionFromFilter(this.state.filter);
        let areFixedLicensesSelected = this.state.deviceCollection.areFixedLicensesSelected();
        if (!!this.state.remoteUrlInfo && !this.isLicenseInRemoteUrl(device, license)) {
            return;
        }
        if (deviceActionType === types_1.eDeviceActionType.activate && (!license.myLicense || !device.connected)) {
            await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.OTHER_USER_LICENSE_WAS_SELECTED_TO_ACTIVATE.userText);
            return;
        }
        else if (deviceActionType === types_1.eDeviceActionType.recover && (!license.myLicense || device.connected)) {
            await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.OTHER_USER_LICENSE_WAS_SELECTED_TO_RECOVER.userText);
            return;
        }
        logger_1.logger.info(`Devices::onDeviceLicenseClick license for ${license.product.name} ${(0, common_5.versionMajorMinorFixToString)(license.version)} on device ${device.id} was ${license.selected ? "unselected" : "selected"}`);
        this.state.deviceCollection.toggleLicenseSelection(license);
        this.handleTargetDeviceAndDrawerThanValidateAndSetState(targetDeviceID, showDrawer, areFixedLicensesSelected);
    }
    onTargetDeviceChanged(targetDevice) {
        this.validateAndSetState({ ...this.state, targetDeviceID: targetDevice ? targetDevice.id : common_2.DUMMY_DEVICE.id });
    }
    setFilter(newFilter) {
        this.validateAndSetState({ ...this.state, filter: newFilter });
    }
    onDeviceHeaderClick(sortType) {
        let newFilter = { ...this.state.filter };
        if (newFilter.sorting.sortType !== sortType) {
            newFilter.sorting.sortType = sortType;
        }
        else {
            newFilter.sorting.direction = newFilter.sorting.direction === types_2.eSortDirection.asc ? types_2.eSortDirection.desc : types_2.eSortDirection.asc;
        }
        this.validateAndSetState({ ...this.state, filter: newFilter });
    }
    onToggleDrawer(_) {
        if (this.state.showDrawer && Devices.getActionFromFilter(this.state.filter) === types_1.eDeviceActionType.recover) {
            return;
        }
        this.validateAndSetState({ ...this.state, showDrawer: !this.state.showDrawer });
    }
    async onGoClick(_) {
        try {
            if (!this.state.deviceCollection.hasSelected()) {
                logger_1.logger.warn(`${this.constructor.name}::onGoClick was called but no licenses were selected`);
                await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.DEVICES_TAB_GO_WAS_CLICKED_WITH_NO_LICENSES.userText);
                return;
            }
            let deviceActionType = Devices.getActionFromFilter(this.state.filter);
            let licensesToMove = this.state.deviceCollection.getLicensesForAction();
            let targetDevice = this.state.targetDeviceID === common_2.CLOUD_DEVICE.id ? common_2.CLOUD_DEVICE
                : devicesService_1.devicesService.physicalDevices.find(device => device.id === this.state.targetDeviceID);
            if (!targetDevice) {
                logger_1.logger.warn(`${this.constructor.name}::onGoClick no target device was selected`);
                await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.DEVICES_TAB_GO_WAS_CLICKED_WITH_NO_TARGET_DEVICE.userText);
                return;
            }
            else if (deviceActionType === types_1.eDeviceActionType.recover &&
                licensesToMove.some(l => !l.licenseInfo.isRecoverable)) {
                logger_1.logger.warn(`${this.constructor.name}::onGoClick a recovery device was selected but also some licenses are not recoverable`);
                await dialogService_1.dialogService.showOKDialog("", centralErrorCodes_1.centralErrorCode.TRYING_TO_RECOVER_A_NON_RECOVERABLE_LICENSE.userText);
                return;
            }
            else if (this.areRemoteOptionsVisible()) {
                let deactivate = deviceActionType === types_1.eDeviceActionType.deactivate;
                try {
                    await session_1.session.createRemoteAction([], licensesToMove, !deactivate, {
                        executeRemote: this.state.remoteOptions.executeRemote,
                        sampleOptions: types_6.eSampleLibraryOptions.none,
                        targetDeviceName: this.state.remoteOptions.targetDeviceName,
                        timeoutValue: this.state.remoteOptions.timeoutValue
                    });
                }
                catch (e) {
                    logger_1.logger.warn('Could not create installation link', e);
                }
                return;
            }
            let processResult = (deviceActionType === types_1.eDeviceActionType.recover) ? await session_1.session.recoverLicenses(licensesToMove, targetDevice) :
                await session_1.session.moveLicenses(licensesToMove, targetDevice);
            if (processResult.success) {
                this.state.deviceCollection.unselectAll();
                this.reset();
                logger_1.logger.info(`${this.constructor.name}::onGoClick process finished successfully`, processResult.title);
            }
            else {
                logger_1.logger.error(`${this.constructor.name}::onGoClick process failed`, processResult.title, processResult.description);
            }
        }
        catch (err) {
            logger_1.logger.error(`${this.constructor.name}::onGoClick failed`, types_4.CentralError.parse(err));
        }
    }
    onConfirmKey(key) {
        logger_1.logger.info(`Devices::onConfirmKey ${key}`);
        this.validateAndSetState({ ...this.state, [key]: !this.state[key] });
    }
    async onToggleLicense(license) {
        let device = this.state.deviceCollection.getDeviceByID(license.deviceID);
        if (!device) {
            return;
        }
        await this.onDeviceLicenseClick(device, license);
    }
    changeDeviceType(dt, callback) {
        if (dt === this.state.filter.group) {
            callback && callback();
            return;
        }
        this.state.deviceCollection.unselectAll();
        this.validateAndSetState({
            ...this.state,
            targetDeviceID: Devices.getDefaultTargetDeviceID(dt),
            filter: { ...this.state.filter, group: dt }
        }, callback);
    }
    onDeviceTypeClick(dt) {
        this.changeDeviceType(dt.value);
    }
    static getDefaultTargetDeviceID(deviceGroup) {
        let result = common_2.DUMMY_DEVICE.id;
        if (deviceGroup === types_1.eDeviceGroupTypes.cloud) {
            if (userSettings_1.userSettings.installation.licenseDevice &&
                devicesService_1.devicesService.isDeviceConnected(userSettings_1.userSettings.installation.licenseDevice)) {
                result = userSettings_1.userSettings.installation.licenseDevice;
            }
            if (result === common_2.DUMMY_DEVICE.id) {
                result = devicesService_1.devicesService.physicalDevices.find(d => d.status !== types_3.eDeviceStatus.readonly)?.id || result;
            }
        }
        else {
            if (session_1.session.currentlyLoggedIn) {
                result = common_2.CLOUD_DEVICE.id;
            }
        }
        if (result === common_2.DUMMY_DEVICE.id && session_1.session.mainDevice && session_1.session.mainDevice.status !== types_3.eDeviceStatus.readonly) {
            result = session_1.session.mainDevice.id;
        }
        return result;
    }
    static getActionFromFilter(filter) {
        return filter.group === types_1.eDeviceGroupTypes.disconnected ? types_1.eDeviceActionType.recover : types_1.eDeviceActionType.activate;
    }
    getTargetDevices() {
        let selectedDeviceIDs = new Set();
        let areFixedLicensesSelected = false;
        for (let license of this.state.deviceCollection.getSelected()) {
            areFixedLicensesSelected ||= license.isFixed;
            selectedDeviceIDs.add(license.deviceID);
        }
        return devicesService_1.devicesService.physicalDevices.filter(d => !selectedDeviceIDs.has(d.id) && d.status !== types_3.eDeviceStatus.readonly && (!areFixedLicensesSelected || d.type === types_3.eDeviceType.computer));
    }
    reset() {
        this.setState(this.getDefaultStateForReset(), () => this.props.onFreeTextChanged(undefined));
    }
    getDefaultStateForReset() {
        let result = { ...Devices.getDefaultState() };
        let newFilter = {
            ...result.filter,
            group: this.state.filter.group
        };
        let targetDeviceID = Devices.getDefaultTargetDeviceID(newFilter.group);
        return { ...result, filter: newFilter, targetDeviceID: targetDeviceID };
    }
    shouldHideDevice(device) {
        let result = true;
        if (!this.props.freeText && device.licenses.count === 0) {
            if (this.state.filter.group === types_1.eDeviceGroupTypes.cloud && device.id === common_2.CLOUD_DEVICE.id) {
                result = false;
            }
            else if (this.state.filter.group === types_1.eDeviceGroupTypes.connected && device.connected && device.id !== common_2.CLOUD_DEVICE.id) {
                result = false;
            }
        }
        if (result) {
            result = device.licenses.isEmptyWithCurrentFilter();
        }
        return result;
    }
    isEmptyWithCurrentFilter(devices) {
        return !devices.some(device => !this.shouldHideDevice(device));
    }
    async marketingBannersChanged() {
        let licensesMarketingLinkLarge = personalizedBannerService_1.personalizedBannerService.getLicensesMarketingLinkLarge();
        this.setState({
            licensesMarketingLinkLarge: licensesMarketingLinkLarge ?? this.state.licensesMarketingLinkLarge
        });
    }
    async onCsvExportClick(_) {
        const deviceCollection = this.state.deviceCollection;
        const selectedLicenses = deviceCollection.hasSelected() ? deviceCollection.getSelected() : deviceCollection.getAllLicenses();
        await licenseReport_1.licenseReport.export(this.state.deviceCollection, selectedLicenses);
    }
    onUserSettingsChanged(newUserSettings) {
        let newTargetDevice = newUserSettings.installation.licenseDevice;
        if (!newTargetDevice ||
            [common_2.CLOUD_DEVICE.id, newTargetDevice].includes(this.state.targetDeviceID) ||
            !devicesService_1.devicesService.physicalDevices.some(d => d.id === newTargetDevice) ||
            this.state.deviceCollection.getSelectedDeviceIDs().includes(newTargetDevice)) {
            return;
        }
        this.setState({ ...this.state, targetDeviceID: newUserSettings.installation.licenseDevice });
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
            const licenses = this.state.deviceCollection.getDevices(filter).flatMap(device => device.licenses.getLicenses());
            licenses.forEach(license => license.filterHit && numResults++);
            message = (0, common_7.phraseSearchResultsNarration)(numResults, translation_1.translation.DEVICES__ACCESSIBILITY_ITEM__SINGLE, translation_1.translation.DEVICES__ACCESSIBILITY_ITEM__PLURAL, translation_1.translation.DEVICES__NO_LICENSES_FOUND);
        }
        this.setState({ searchBoxAriaLive: message });
    }
    onApplyNavigationParams(action) {
        (0, common_4.handleNavigationParams)(action, types_5.eMainViewType.licenses, (params) => {
            if (params.group) {
                this.changeDeviceType(params.group);
            }
        });
    }
    onConnectedDevicesChanged(connectedDevices) {
        const connectedDeviceIDs = connectedDevices.map(device => device.id);
        const isDeviceConnected = (deviceID) => connectedDeviceIDs.includes(deviceID);
        const isDeviceDisconnected = (deviceID) => !connectedDeviceIDs.includes(deviceID);
        const isDeviceVisible = (this.state.filter.group === types_1.eDeviceGroupTypes.disconnected) ? isDeviceDisconnected : isDeviceConnected;
        const targetDeviceID = Devices.getDefaultTargetDeviceID(this.state.filter.group);
        this.setState({ targetDeviceID });
        if (this.state.filter.group === types_1.eDeviceGroupTypes.cloud) {
            return;
        }
        if (this.state.deviceCollection.getSelected().some(license => license.selected && !isDeviceVisible(license.deviceID))) {
            const devicesToDeselect = this.state.deviceCollection.getDevicesWithSelectedLicenses()
                .filter(device => !isDeviceVisible(device.id));
            devicesToDeselect.forEach(device => device.licenses.unselectAllWithCurrentFilter());
        }
    }
    areRemoteOptionsVisible() {
        return this.state.remoteOptions.installationType === types_7.eSoftwareInstallOptions.installRemotely &&
            [types_1.eDeviceGroupTypes.cloud, types_1.eDeviceGroupTypes.disconnected].includes(this.state.filter.group);
    }
    isDeviceInRemoteUrl(device) {
        return this.state.remoteUrlInfo?.deviceID === device.id;
    }
    isLicenseInRemoteUrl(device, license) {
        return this.isDeviceInRemoteUrl(device) && !!this.state.remoteUrlInfo?.licenses.some(lid => lid === license.id);
    }
}
exports.Devices = Devices;
Devices.contextType = navigationContext_1.NavigationContext;
__decorate([
    decorators_1.bind
], Devices.prototype, "onExternalActivationRequest", null);
__decorate([
    decorators_1.bind
], Devices.prototype, "onExternalDeactivationRequest", null);
__decorate([
    decorators_1.bind
], Devices.prototype, "onLogout", null);
__decorate([
    decorators_1.bind
], Devices.prototype, "onSessionLoadingProducts", null);
__decorate([
    componentDecorators_1.stopEvent
], Devices.prototype, "onToggleDrawer", null);
__decorate([
    decorators_1.bind
], Devices.prototype, "marketingBannersChanged", null);
__decorate([
    componentDecorators_1.stopEvent
], Devices.prototype, "onCsvExportClick", null);
__decorate([
    decorators_1.bind
], Devices.prototype, "onUserSettingsChanged", null);
__decorate([
    decorators_1.bind
], Devices.prototype, "onFreeTextChanged", null);
__decorate([
    decorators_1.bind
], Devices.prototype, "onApplyNavigationParams", null);
__decorate([
    decorators_1.bind
], Devices.prototype, "onConnectedDevicesChanged", null);
