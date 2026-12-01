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
exports.DevicesDrawer = void 0;
const React = __importStar(require("react"));
const types_1 = require("./types");
const types_2 = require("../../services/devices/types");
const translation_1 = require("../../services/translation/translation");
const drawerTargetDeviceSelect_1 = require("../shared/devices/drawerTargetDeviceSelect");
const componentDecorators_1 = require("../shared/componentDecorators");
const scrollbar_1 = __importDefault(require("../shared/controls/scrollbar"));
const common_1 = require("../shared/drawer/common");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const common_2 = require("../../session/common");
const session_1 = require("../../session/session");
const utils_1 = require("../../services/utils");
const devicesService_1 = require("../../services/devices/devicesService");
const externalLink_1 = require("../shared/links/externalLink");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const types_3 = require("../products/types");
const userSettings_1 = require("../../services/configuration/user/userSettings");
const utils_2 = require("../utils");
const types_4 = require("../../products/types");
const personalizedBannerService_1 = require("../../services/marketing/personalizedBannerService");
const decorators_1 = require("../../services/decorators/decorators");
const drawerAssistanceMessage_1 = __importDefault(require("../shared/drawer/drawerAssistanceMessage"));
const drawerAction_1 = __importDefault(require("../shared/drawer/drawerAction"));
const marketingBanner_1 = __importDefault(require("../shared/drawer/marketingBanner"));
const selectedLicensesList_1 = __importDefault(require("./selectedLicensesList"));
const confirmationNotice_1 = __importDefault(require("../shared/drawer/notice/confirmationNotice"));
const fixedLicenseNotice_1 = __importDefault(require("../shared/drawer/notice/fixedLicenseNotice"));
const textNotice_1 = __importDefault(require("../shared/drawer/notice/textNotice"));
const adminActionsSelectionList_1 = __importDefault(require("../products/drawer/adminActionsSelectionList"));
const adminTargetDeviceName_1 = __importDefault(require("../products/drawer/adminTargetDeviceName"));
const NOTICE_ANIMATION_MS = 1500;
class DevicesDrawer extends React.Component {
    constructor(props) {
        super(props);
        this.scrollRef = React.createRef();
        this.assistanceMessageRef = React.createRef();
        this.noticeAnimationTimer = null;
        this.state = {
            noticeAnimation: false,
            licensesMarketingLinkSmall: ""
        };
    }
    componentDidMount() {
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(this.marketingBannersChanged);
    }
    componentWillUnmount() {
        this.clearNoticeAnimationTimer();
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribe(this.marketingBannersChanged);
    }
    render() {
        let selectedDevices = this.props.deviceCollection.getDevicesWithSelectedLicenses();
        let isFixed = this.props.deviceCollection.areFixedLicensesSelected();
        let notices = this.renderNotices(selectedDevices, isFixed);
        let licensesList = this.renderLicensesList(selectedDevices);
        let targetDevices = this.renderTargetDevices(isFixed);
        let adminOptions = this.renderAdminModeOptionsWithActions(this.props.showAdminMode);
        let actions = {
            ...this.props.drawerAction, onClick: (e) => {
                this.props.drawerAction.disabled ? this.onDisabledButtonClicked(e) : this.props.drawerAction.onClick(e);
            }
        };
        return React.createElement("div", { className: "drawer devicesDrawer hotspotContainer focusListContainer focusTabContainer" },
            React.createElement("label", { className: "header", role: "heading", "aria-level": 4, "aria-label": translation_1.translation.GENERAL__DRAWER__LIST_SUMMARY__ACCESSIBILITY }, translation_1.translation.PRODUCTS__DRAWER_SELECTED_PRODUCTS__TITLE),
            React.createElement(scrollbar_1.default, { ref: this.scrollRef },
                React.createElement("form", { action: "", onSubmit: e => this.onSubmit(e) },
                    React.createElement(drawerAssistanceMessage_1.default, { drawerAction: this.props.drawerAction, ref: this.assistanceMessageRef }),
                    notices,
                    licensesList,
                    targetDevices,
                    adminOptions)),
            React.createElement(drawerAction_1.default, { action: actions, activatedTimer: () => this.activatedNoticeTimer() }),
            React.createElement(marketingBanner_1.default, { specialsUri: this.state.licensesMarketingLinkSmall, marketingBannerType: common_1.eMarketingBannerType.small }));
    }
    renderAdminModeOptionsWithActions(showAdminActions) {
        let remoteOptions = this.props.remoteOptions;
        return showAdminActions ?
            React.createElement(adminActionsSelectionList_1.default, { shouldExecute: remoteOptions.executeRemote, installationType: remoteOptions.installationType, timeoutValue: remoteOptions.timeoutValue, onChangedInstallationAction: (actionSelected) => {
                    this.props.onRemoteInstallationChange({ ...this.props.remoteOptions, installationType: actionSelected });
                    this.setState({ ...this.state });
                }, onChangeExecuteStatus: (status) => {
                    this.props.onRemoteInstallationChange({ ...remoteOptions, executeRemote: status });
                    this.setState({ ...this.state });
                }, onChangeTimeoutValue: async (timeout) => {
                    this.props.onRemoteInstallationChange({ ...remoteOptions, timeoutValue: timeout });
                    this.setState({ ...this.state });
                    await userSettings_1.userSettings.update({ adminMode: { linkTimeout: timeout } });
                } }, remoteOptions.installationType === types_3.eSoftwareInstallOptions.installRemotely && this.props.deviceActionType === types_1.eDeviceActionType.activate &&
                React.createElement(adminTargetDeviceName_1.default, { name: this.props.remoteOptions.targetDeviceName, onChange: (name) => this.props.onRemoteInstallationChange({ ...remoteOptions, targetDeviceName: name }) }))
            : null;
    }
    renderLicensesList(selectedDevices) {
        let label = (0, utils_1.stringFormat)(translation_1.translation.GENERAL__DRAWER_LIST_TITLE__ACCESSIBILITY, translation_1.translation.PRODUCTS__DRAWER_SELECTED_PRODUCTS__TITLE, this.props.drawerAction.caption);
        return React.createElement(selectedLicensesList_1.default, { selectedDevices: selectedDevices, classes: "field alternating list", accessibility: { label: label }, onDeviceLicenseClicked: licenseInfo => this.onDeviceLicenseClicked(licenseInfo) });
    }
    renderTargetDevices(areFixedLicensesSelected) {
        let filter;
        if (this.props.deviceActionType === types_1.eDeviceActionType.activate && this.props.remoteOptions.installationType === types_3.eSoftwareInstallOptions.installRemotely) {
            return null;
        }
        else if (this.props.deviceActionType === types_1.eDeviceActionType.deactivate && this.props.remoteOptions.installationType === types_3.eSoftwareInstallOptions.installRemotely) {
            filter = device => device.id === common_2.CLOUD_DEVICE.id;
        }
        else if (areFixedLicensesSelected) {
            filter = device => device.id === session_1.session.mainDevice?.id;
        }
        else {
            filter = device => this.props.targetDevices.some(td => td.id === device.id);
        }
        return React.createElement(drawerTargetDeviceSelect_1.DrawerTargetDeviceSelect, { selectedDeviceID: this.props.targetDeviceID, showCloudDevice: this.props.showCloudDevice, showDontActivate: false, deviceFilter: filter, onClick: device => this.onTargetDeviceChanged(device) });
    }
    renderNotices(selectedDevices, areFixedLicensesSelected) {
        let notices = [];
        let device = devicesService_1.devicesService.physicalDevices.find(d => d.id === this.props.targetDeviceID);
        let selectedRequiresVmProducts = selectedDevices.flatMap(d => d.licenses.getSelected().filter(l => l.product.isVmRequired)).map(d => d.product);
        let selectedRequiresAioProducts = selectedDevices.flatMap(d => d.licenses.getSelected().filter(l => l.product.isAioRequired)).map(d => d.product);
        let hasAllowedAioProductsOnly = selectedDevices.every(d => d.licenses.getSelected().every(l => l.product.isAioAllowed || l.product.availability === types_4.eAvailability.internal || l.product.isBundle));
        let hasAllowedVenueProductsOnly = selectedDevices.every(d => d.licenses.getSelected().every(l => l.product.isVenueAllowed || l.product.availability === types_4.eAvailability.internal || l.product.isBundle));
        if (this.props.deviceActionType === types_1.eDeviceActionType.activate && !this.props.fixedLicensesConfirmed && areFixedLicensesSelected) {
            notices.push(React.createElement(fixedLicenseNotice_1.default, { key: "fixedLicensesConfirm", confirmed: this.props.fixedLicensesConfirmed, onConfirm: () => this.props.onFixedLicensesConfirm() }));
        }
        else if (this.props.deviceActionType === types_1.eDeviceActionType.deactivate && this.props.remoteOptions.installationType !== types_3.eSoftwareInstallOptions.installRemotely) {
            notices.push(React.createElement(confirmationNotice_1.default, { caption: translation_1.translation.DEVICES__RECOVER_NOTICE_TITLE, type: common_1.eNoticeType.warning, warnAlways: true, key: types_1.eDeviceActionType[this.props.deviceActionType], confirmed: this.props.recoverConfirmed, onConfirmChanged: () => this.props.onRecoverConfirm(), text: translation_1.translation.DEVICES__RECOVER_NOTICE_1 },
                React.createElement(externalLink_1.MemoizedExternalLink, { uri: wavesData_1.wavesData.supportRecoverMoveLicenses, description: translation_1.translation.DEVICES__RECOVER_SUPPORT_MOVE_LICENSES, popupDirection: externalLink_1.ePopupDirection.inlineStart }),
                React.createElement("label", { className: "textWithSpaces" }, translation_1.translation.DEVICES__RECOVER_NOTICE_2),
                React.createElement(externalLink_1.MemoizedExternalLink, { uri: wavesData_1.wavesData.supportRecoverDisconnectedDevice, description: translation_1.translation.DEVICES__RECOVER_SUPPORT_MAIN_DEVICE_DISCONNECTED, popupDirection: externalLink_1.ePopupDirection.inlineStart })));
        }
        if (device && device.status === types_2.eDeviceStatus.unsupportedForActivation && this.props.deviceActionType === types_1.eDeviceActionType.activate) {
            notices.push(React.createElement(textNotice_1.default, { caption: translation_1.translation.DEVICES__RANDOM_MAC_ADDRESS_NOTICE_TITLE, key: "unsupportedForActivation", type: common_1.eNoticeType.attention, text: (0, utils_1.stringFormat)(translation_1.translation.DEVICES__RANDOM_MAC_ADDRESS_NOTICE_TEXT, appInformationService_1.appInformationService.name), children: React.createElement(externalLink_1.MemoizedExternalLink, { uri: wavesData_1.wavesData.supportForRandomMacAddressActivateLicenses, description: translation_1.translation.DEVICES__LEARN_MORE, popupDirection: externalLink_1.ePopupDirection.inlineStart }) }));
        }
        if (this.props.targetDeviceID && this.props.targetDeviceID !== common_2.CLOUD_DEVICE.id && this.props.hasDuplicated) {
            notices.push(React.createElement(confirmationNotice_1.default, { caption: translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__ALREADY_ACTIVATED__TITLE, key: "confirmDuplicated", type: common_1.eNoticeType.warning, confirmed: this.props.duplicateLicensesConfirmed, onConfirmChanged: () => this.props.onDuplicateLicensesConfirm(), text: translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__ALREADY_ACTIVATED__NOTICE }));
        }
        let notice = (0, utils_2.renderPreventInstallationNotice)(selectedRequiresVmProducts, selectedRequiresAioProducts, hasAllowedAioProductsOnly, hasAllowedVenueProductsOnly, this.props.remoteOptions.installationType);
        if (notice) {
            notices.push(notice);
        }
        if (this.props.remoteOptions.installationType === types_3.eSoftwareInstallOptions.installRemotely &&
            this.props.deviceActionType === types_1.eDeviceActionType.deactivate &&
            this.props.deviceCollection.getSelectedDeviceIDs().length > 1) {
            notices.push(React.createElement(textNotice_1.default, { caption: translation_1.translation.DEVICES__REMOTE_DEACTIVATION_NOTICE_TITLE, key: "singleDeviceAllowed", type: common_1.eNoticeType.warning, text: translation_1.translation.DEVICES__REMOTE_DEACTIVATION_NOTICE_TEXT }));
        }
        return (0, common_1.renderNoticesContainer)(this.state.noticeAnimation, notices);
    }
    onDeviceLicenseClicked(license) {
        this.props.onLicenseClick(license);
    }
    onTargetDeviceChanged(device) {
        this.props.onTargetDeviceChanged(device);
    }
    onSubmit(_) {
        return false;
    }
    onDisabledButtonClicked(_) {
        this.activatedNoticeTimer();
    }
    activatedNoticeTimer() {
        if (!this.noticeAnimationTimer) {
            this.setState({ ...this.state, noticeAnimation: true });
            this.noticeAnimationTimer = setTimeout(() => {
                this.setState({ ...this.state, noticeAnimation: false });
                this.clearNoticeAnimationTimer();
            }, NOTICE_ANIMATION_MS);
        }
    }
    clearNoticeAnimationTimer() {
        if (this.noticeAnimationTimer) {
            clearTimeout(this.noticeAnimationTimer);
            this.noticeAnimationTimer = null;
        }
    }
    async marketingBannersChanged() {
        let licensesMarketingLinkSmall = personalizedBannerService_1.personalizedBannerService.getLicensesMarketingLinkSmall();
        this.setState({
            licensesMarketingLinkSmall: licensesMarketingLinkSmall ?? this.state.licensesMarketingLinkSmall
        });
    }
}
exports.DevicesDrawer = DevicesDrawer;
__decorate([
    componentDecorators_1.stopEvent
], DevicesDrawer.prototype, "onSubmit", null);
__decorate([
    decorators_1.bind
], DevicesDrawer.prototype, "marketingBannersChanged", null);
