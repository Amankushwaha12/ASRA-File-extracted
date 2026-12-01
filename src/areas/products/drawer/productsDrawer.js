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
exports.ProductsDrawer = exports.MAX_PRODUCT_NAMES_IN_NOTICE = void 0;
const React = __importStar(require("react"));
const translation_1 = require("../../../services/translation/translation");
const types_1 = require("../types");
const drawerTargetDeviceSelect_1 = require("../../shared/devices/drawerTargetDeviceSelect");
const types_2 = require("../../../services/os/types");
const collapsibleTargetFolder_1 = require("../../shared/controls/collapsibleTargetFolder");
const types_3 = require("../../../services/devices/types");
const common_1 = require("../../../session/common");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const componentDecorators_1 = require("../../shared/componentDecorators");
const devicesService_1 = require("../../../services/devices/devicesService");
const externalLink_1 = require("../../shared/links/externalLink");
const appInformationService_1 = require("../../../services/appInformation/appInformationService");
const types_4 = require("../../../services/configuration/user/types");
const scrollbar_1 = __importDefault(require("../../shared/controls/scrollbar"));
const common_2 = require("../../shared/drawer/common");
const common_3 = require("../common");
const utils_1 = require("../../../services/utils");
const session_1 = require("../../../session/session");
const offlineInstallerService_1 = require("../../../services/offlineInstaller/offlineInstallerService");
const userSettings_1 = require("../../../services/configuration/user/userSettings");
const dropDownMenu_1 = require("../../shared/controls/dropDownMenu");
const themeContext_1 = require("../../contexts/themeContext");
const createInstaller_1 = require("../../../services/centralProcesses/createInstaller");
const tour_1 = require("../../tour/tour");
const utils_2 = require("../../utils");
const types_5 = require("../../../products/types");
const common_4 = require("../../../services/configuration/central/common");
const osService_1 = require("../../../services/os/osService");
const logger_1 = require("../../../services/log/logger");
const personalizedBannerService_1 = require("../../../services/marketing/personalizedBannerService");
const decorators_1 = require("../../../services/decorators/decorators");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
const marketingBanner_1 = __importDefault(require("../../shared/drawer/marketingBanner"));
const installerTitle_1 = __importDefault(require("./installerTitle"));
const productsDrawerList_1 = __importDefault(require("./productsDrawerList"));
const targetOSSelectionList_1 = __importDefault(require("./targetOSSelectionList"));
const drawerAction_1 = __importDefault(require("../../shared/drawer/drawerAction"));
const drawerAssistanceMessage_1 = __importDefault(require("../../shared/drawer/drawerAssistanceMessage"));
const confirmationNotice_1 = __importDefault(require("../../shared/drawer/notice/confirmationNotice"));
const fixedLicenseNotice_1 = __importDefault(require("../../shared/drawer/notice/fixedLicenseNotice"));
const textNotice_1 = __importDefault(require("../../shared/drawer/notice/textNotice"));
const requiredSpaceValidationProps_1 = __importDefault(require("../../shared/controls/requiredSpaceValidationProps"));
const installProductAdminMode_1 = __importDefault(require("./installProductAdminMode"));
const adminTargetDeviceName_1 = __importDefault(require("./adminTargetDeviceName"));
const switchButton_1 = __importDefault(require("../../shared/controls/switchButton"));
const NOTICE_ANIMATION_MS = 1500;
const CONFIRM_ANIMATION_MS = 500;
exports.MAX_PRODUCT_NAMES_IN_NOTICE = 7;
const UNSUPPORTED_REPO_WITH_EXCLUSION = 14;
class ProductsDrawer extends React.Component {
    constructor(props) {
        super(props);
        this.scrollRef = React.createRef();
        this.assistanceMessageRef = React.createRef();
        this.installerTitleInputRef = React.createRef();
        this.noticeAnimationTimer = null;
        this.state = {
            noticeAnimation: false,
            productsMarketingLinkSmall: ""
        };
    }
    async componentDidMount() {
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(this.marketingBannersChanged);
    }
    componentWillUnmount() {
        this.clearNoticeAnimationTimer();
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribe(this.marketingBannersChanged);
    }
    render() {
        let isInstall = this.props.installOptions.installType === types_1.eSoftwareInstallOptions.install;
        let isInstallOrActivate = isInstall || this.props.installOptions.installType === types_1.eSoftwareInstallOptions.licensesOnly;
        let isOffline = this.props.filter.group === types_1.eProductsGroupType.offline || this.props.installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller;
        let selectedProducts = this.props.productCollection ? this.props.productCollection.getSelected()
            .sort((a, b) => a.metadata.key.localeCompare(b.metadata.key)) : [];
        let hasSelected = selectedProducts.length > 0;
        let showActions = !this.props.hideActions && hasSelected;
        let showLicenseInfo = isInstall && !!this.props.installOptions.targetLicenseDeviceID;
        let areFixedLicensesSelected = selectedProducts.some(p => p.metadata.licensesMetadata.some(l => l.selected && l.isFixed));
        let notices = this.renderNotices(selectedProducts, isInstallOrActivate, areFixedLicensesSelected);
        let differentiateUpdates = isInstall && !!this.props.differentiateUpdates;
        let selectedProductsList = hasSelected && this.renderSelectedProducts(selectedProducts, differentiateUpdates, showLicenseInfo, showActions);
        let sampleLibraries = this.renderSampleLibraries(selectedProducts, showActions);
        let requiredOSType = selectedProducts.some(p => p.product.isAioRequired || p.product.isVmRequired) ? types_2.eOSType.windows : undefined;
        let installerOptions = this.renderCreateInstallerOptions(showActions, requiredOSType);
        let adminOptions = !isOffline && this.renderAdminModeOptionsWithActions(showActions);
        let targetDevice = this.renderLicenseOptions(selectedProducts, showActions, areFixedLicensesSelected);
        let showValidations = showActions && this.props.installOptions.installType !== types_1.eSoftwareInstallOptions.installRemotely;
        let validations = showValidations && React.createElement(requiredSpaceValidationProps_1.default, { containerClassName: "validationMessage requiredSpace", validationResult: this.props.installOptions.requireSpaceValidation });
        let actions = {
            ...this.props.drawerAction, onClick: (e) => {
                this.props.drawerAction.disabled ? this.onDisabledButtonClicked(e) : this.props.drawerAction.onClick(e);
            }
        };
        return React.createElement("div", { className: "drawer productsDrawer hotspotContainer focusListContainer focusTabContainer" },
            React.createElement("label", { className: "header", role: "heading", "aria-level": 4, "aria-label": translation_1.translation.GENERAL__DRAWER__LIST_SUMMARY__ACCESSIBILITY }, translation_1.translation.PRODUCTS__DRAWER_SELECTED_PRODUCTS__TITLE),
            React.createElement(scrollbar_1.default, { ref: this.scrollRef },
                React.createElement("form", { action: "", onSubmit: e => this.onSubmit(e) },
                    React.createElement(drawerAssistanceMessage_1.default, { drawerAction: this.props.drawerAction, ref: this.assistanceMessageRef }),
                    notices,
                    selectedProductsList,
                    sampleLibraries,
                    installerOptions,
                    adminOptions,
                    targetDevice)),
            React.createElement(drawerAction_1.default, { action: actions, activatedTimer: () => this.activatedNoticeTimer() }, validations),
            React.createElement(marketingBanner_1.default, { specialsUri: this.state.productsMarketingLinkSmall, marketingBannerType: common_2.eMarketingBannerType.small }));
    }
    renderSelectedProducts(selectedProducts, differentiateUpdates, showLicenses, showActions) {
        let label = (0, utils_1.stringFormat)(translation_1.translation.GENERAL__DRAWER_LIST_TITLE__ACCESSIBILITY, translation_1.translation.PRODUCTS__DRAWER_SELECTED_PRODUCTS__TITLE, this.props.drawerAction.caption);
        return showActions &&
            React.createElement(productsDrawerList_1.default, { classes: "field alternating list", differentiateUpdates: differentiateUpdates, products: selectedProducts, showLicenses: showLicenses, title: translation_1.translation.PRODUCTS__SELECTED_PRODUCTS_SUMMARY_TITLE, accessibility: { label: label || "", hidden: false }, installOptions: this.props.installOptions, onSelectedProductChanged: p => this.props.onProductClick(p), onAllUpdatesRemoved: this.props.onUnselectAllUpdates });
    }
    renderSampleLibraries(selectedProducts, showActions) {
        if (!(0, utils_2.isSampleLibraryEnabled)() || !selectedProducts.some(sp => sp.product.relatedProducts.length > 0)) {
            return null;
        }
        if (this.props.installOptions.installType === types_1.eSoftwareInstallOptions.installRemotely) {
            let selection = this.getSampleLibraryOptions();
            return React.createElement("div", { className: "field dropdown" },
                React.createElement("label", { className: "fieldTitle" }, translation_1.translation.REMOTE_SAMPLE_LIBRARY_OPTIONS),
                React.createElement(dropDownMenu_1.DropDownMenu, { className: "sampleOptionsForRemote", caption: '', items: selection, selectedIndex: this.props.installOptions.remoteExecutionOptions.sampleOptions, emphasizeTrigger: false }));
        }
        else if (this.props.installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller ||
            this.props.installOptions.installType === types_1.eSoftwareInstallOptions.uninstall || !showActions ||
            !selectedProducts.some(sp => sp.metadata.selectedSampleTypes.size > 0)) {
            return null;
        }
        return React.createElement(collapsibleTargetFolder_1.CollapsibleTargetFolder, { targetFolder: this.props.installOptions.instrumentsDataFolder, folderSuffix: wavesData_1.wavesData.sampleLibrariesSuffix, classes: "field", title: translation_1.translation.PRODUCTS__SAMPLE_LIBRARIES_DATA_FOLDER_TITLE, onFolderSelectionChanged: (pathValidationResult) => this.onSelectInstrumentsDataFolder(pathValidationResult) });
    }
    getSampleLibraryOptions() {
        function enumToString(enumValue) {
            const enumString = types_4.eSampleLibraryOptions[enumValue];
            return enumString.charAt(0).toUpperCase() + enumString.slice(1).toLowerCase();
        }
        let { installOptions } = this.props;
        return [{
                value: types_4.eSampleLibraryOptions.none, caption: enumToString(types_4.eSampleLibraryOptions.none),
                imageUri: `controls/${this.context}/sd-hover.svg`
            },
            {
                value: types_4.eSampleLibraryOptions.sd, caption: enumToString(types_4.eSampleLibraryOptions.sd),
                imageUri: `controls/${this.context}/sd.svg`
            },
            {
                value: types_4.eSampleLibraryOptions.hd, caption: enumToString(types_4.eSampleLibraryOptions.hd),
                imageUri: `controls/${this.context}/hd.svg`
            },
            {
                value: types_4.eSampleLibraryOptions.both, caption: enumToString(types_4.eSampleLibraryOptions.both),
                imageUri: `controls/${this.context}/hd.svg`
            }]
            .map(option => {
            return {
                caption: option.caption,
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.image,
                imageUri: option.imageUri,
                onClick: () => {
                    this.props.onChangeInstallOptions({
                        ...installOptions,
                        remoteExecutionOptions: { ...installOptions.remoteExecutionOptions, sampleOptions: option.value }
                    });
                }
            };
        });
    }
    renderCreateInstallerOptions(showActions, requiredOS) {
        if (this.props.installOptions.installType !== types_1.eSoftwareInstallOptions.createInstaller || !showActions) {
            return null;
        }
        return React.createElement(React.Fragment, null,
            React.createElement(collapsibleTargetFolder_1.CollapsibleTargetFolder, { targetFolder: this.props.installOptions.targetPath, folderSuffix: "", classes: "field", title: translation_1.translation.PRODUCTS__TARGET_FOLDER_TITLE, onFolderSelectionChanged: targetPath => this.onSelectTargetFolder(targetPath) }),
            React.createElement(targetOSSelectionList_1.default, { targetOS: this.props.installOptions.targetOS, requiredOS: requiredOS, onChange: osType => this.onTargetOSChanged(osType) }),
            React.createElement(installerTitle_1.default, { title: this.props.installOptions.targetInstallerTitle, onChange: title => this.onTargetInstallerTitleChanged(title), onCreateRef: inputRef => this.installerTitleInputRef = inputRef }));
    }
    renderAdminModeOptionsWithActions(showAdminActions) {
        let installOptions = this.props.installOptions;
        let hasLicense = this.props.productCollection?.getProductsToInstall().some(p => p.isLicensed && p.canBeActivated()) ?? false;
        return userSettings_1.userSettings.advancedMode.remoteAssistance && this.props.installOptions.installType !== types_1.eSoftwareInstallOptions.uninstall && showAdminActions ?
            React.createElement(installProductAdminMode_1.default, { shouldExecute: installOptions.remoteExecutionOptions.executeRemote, installationType: installOptions.installType, shouldActivate: installOptions.activateLicensesOnRemoteMachine, timeoutValue: installOptions.remoteExecutionOptions.timeoutValue, hasLicense: hasLicense, onChangedInstallationAction: (actionSelected) => this.onAdminActionChanged(actionSelected), onChangeActivationStatus: (status) => this.onActivationStatusChanged(status), onChangeExecuteStatus: (status) => this.onExecuteStatusChanged(status), onChangeTimeoutValue: (timeout) => this.onTimeoutStatusChanged(timeout) }, installOptions.activateLicensesOnRemoteMachine && installOptions.installType === types_1.eSoftwareInstallOptions.installRemotely &&
                React.createElement(adminTargetDeviceName_1.default, { name: this.props.installOptions.remoteExecutionOptions.targetDeviceName, onChange: (name) => this.onRemoteDeviceNameChanged(name) }))
            : null;
    }
    renderLicenseOptions(selectedProducts, showActions, areFixedLicensesSelected) {
        const { installType, targetLicenseDeviceID, installAgainIfRelevant } = this.props.installOptions;
        if (installType === types_1.eSoftwareInstallOptions.createInstaller || installType === types_1.eSoftwareInstallOptions.installRemotely || !selectedProducts.find(sp => sp.metadata.canBeActivated ||
            (sp.metadata.licensedForMe && sp.metadata.existOnThisMachine)) || !showActions) {
            return;
        }
        let selectedSourceDevices = ProductsDrawer.getUniqueSourceDevices(selectedProducts, installType);
        if (selectedSourceDevices.size === 0) {
            return;
        }
        let deviceFilter;
        let showCloud = !selectedSourceDevices.has(common_1.CLOUD_DEVICE.id);
        if (areFixedLicensesSelected) {
            deviceFilter = device => device.id === session_1.session.mainDevice?.id;
        }
        else {
            deviceFilter = device => !selectedSourceDevices.has(device.id) && device.status !== types_3.eDeviceStatus.readonly;
        }
        let showInstallAgain = (0, common_3.shouldShowInstallAgain)(targetLicenseDeviceID, selectedProducts);
        let installAgainCaption = translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__INSTALL_AGAIN_TITLE;
        let allLicenseOnly = selectedProducts.length > 0 && selectedProducts.every(p => p.product.isLicenseOnly);
        return React.createElement(drawerTargetDeviceSelect_1.DrawerTargetDeviceSelect, { selectedDeviceID: targetLicenseDeviceID, showCloudDevice: showCloud, showDontActivate: installType === types_1.eSoftwareInstallOptions.install, disableDontActivate: allLicenseOnly, showDontDeactivate: installType === types_1.eSoftwareInstallOptions.uninstall, emptyMessage: translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__PLEASE_NARROW_PRODUCTS_SELECTION, deviceFilter: deviceFilter, onClick: device => this.onLicenseTargetDeviceChanged(device) }, showInstallAgain && React.createElement(switchButton_1.default, { id: "installAgain", checked: installAgainIfRelevant, className: "installAgain splitter", onChange: (newValue) => this.onInstallAgainStatusChange(newValue), accessibility: { label: installAgainCaption }, caption: installAgainCaption }));
    }
    renderNotices(selectedProducts, isInstallOrActivate, areFixedLicensesSelected) {
        let results = [];
        let device = devicesService_1.devicesService.physicalDevices.find(d => d.id === this.props.installOptions.targetLicenseDeviceID);
        let selectedRequiresVmProducts = selectedProducts.filter(p => p.product.isVmRequired).map(p => p.product);
        let selectedRequiresAioProducts = selectedProducts.filter(p => p.product.isAioRequired).map(p => p.product);
        let hasAllowedAioProductsOnly = selectedProducts.every(p => p.product.isAioAllowed || p.product.availability === types_5.eAvailability.internal);
        let hasAllowedVenueProductsOnly = selectedProducts.every(p => p.product.isVenueAllowed || p.product.availability === types_5.eAvailability.internal);
        let installRemotely = this.props.installOptions.installType === types_1.eSoftwareInstallOptions.installRemotely;
        let unsupportedOS = selectedProducts.length > 0 && !(0, common_3.areProductsSystemCompatible)(osService_1.osService.osType, osService_1.osService.osVersion, selectedProducts.map(p => p.product));
        let caption;
        let confirmed;
        if (device && device.status === types_3.eDeviceStatus.unsupportedForActivation && this.props.installOptions.installType === types_1.eSoftwareInstallOptions.install) {
            results.push(React.createElement(textNotice_1.default, { caption: translation_1.translation.DEVICES__RANDOM_MAC_ADDRESS_NOTICE_TITLE, key: "unsupportedForActivation", type: common_2.eNoticeType.attention, text: (0, utils_1.stringFormat)(translation_1.translation.DEVICES__RANDOM_MAC_ADDRESS_NOTICE_TEXT, appInformationService_1.appInformationService.name), children: React.createElement(externalLink_1.MemoizedExternalLink, { uri: wavesData_1.wavesData.supportForRandomMacAddressInstallProducts, description: translation_1.translation.DEVICES__LEARN_MORE, popupDirection: externalLink_1.ePopupDirection.inlineStart }) }));
        }
        if (this.props.installOptions.installType === types_1.eSoftwareInstallOptions.uninstall) {
            return false;
        }
        if (unsupportedOS && this.props.installOptions.installType === types_1.eSoftwareInstallOptions.install) {
            logger_1.logger.warn(`${this.constructor.name}::renderNotices OS incompatible with selected products`);
        }
        if (this.props.installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller) {
            results.push(React.createElement(confirmationNotice_1.default, { caption: translation_1.translation.VALIDATION__REQUIRES_VALID_LICENSE_TITLE, key: "createInstallerMakeSureYouHaveLicenses", type: common_2.eNoticeType.warning, warnAlways: true, confirmed: this.props.installOptions.noLicenses === types_1.eInstallationConfirmationStatus.confirmed, onConfirmChanged: () => this.onConfirm("noLicenses"), text: translation_1.translation.VALIDATION__REQUIRES_VALID_LICENSE_NOTICE }));
        }
        if ((0, utils_2.isSampleLibraryEnabled)() && this.props.installOptions.installType !== types_1.eSoftwareInstallOptions.licensesOnly &&
            selectedProducts.some(sp => sp.metadata.hasSamples &&
                sp.metadata.selectedSampleTypes.size === 0 && (this.props.installOptions.installType === types_1.eSoftwareInstallOptions.createInstaller || !sp.metadata.areSamplesInstalled) &&
                !sp.metadata.areSamplesCovered)) {
            let productsWithoutSamples = selectedProducts
                .filter(p => p.metadata.hasSamples && p.metadata.selectedSampleTypes.size === 0)
                .map(p => p.metadata.name);
            let someProductsWithoutSamples = productsWithoutSamples.length > 0 &&
                productsWithoutSamples.length < selectedProducts.filter(p => p.metadata.hasSamples).length;
            if (productsWithoutSamples.length >= exports.MAX_PRODUCT_NAMES_IN_NOTICE) {
                productsWithoutSamples = [...productsWithoutSamples.slice(0, exports.MAX_PRODUCT_NAMES_IN_NOTICE), "..."];
            }
            confirmed = this.props.installOptions.missingSampleLibraries === types_1.eInstallationConfirmationStatus.confirmed;
            if (someProductsWithoutSamples && confirmed) {
                caption = translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__MISSING_SOME_SAMPLE_LIBRARIES__TITLE;
            }
            else {
                caption = translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__MISSING_SAMPLE_LIBRARIES__TITLE;
            }
            results.push(React.createElement(confirmationNotice_1.default, { caption: caption, key: "missingSampleLibraries", type: common_2.eNoticeType.warning, confirmed: confirmed, warnAlways: true, confirmedDetails: someProductsWithoutSamples ? productsWithoutSamples.join(", ") : undefined, onConfirmChanged: () => this.onConfirm("missingSampleLibraries"), text: (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__MISSING_SAMPLE_LIBRARIES__NOTICE, productsWithoutSamples.join(", ")) },
                React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.PRODUCTS__DOWNLOAD_SAMPLE_LIBRARIES_TITLE__NOTICE, uri: wavesData_1.wavesData.downloadSamplesInstallProductsNotice, popupDirection: externalLink_1.ePopupDirection.inlineStart })));
        }
        if (centralSettings_1.centralSettings.svMixUnlockVersionID > 0 && selectedProducts.some(p => p.metadata.serverVersionID === centralSettings_1.centralSettings.svMixUnlockVersionID)) {
            results.push(React.createElement(textNotice_1.default, { caption: translation_1.translation.VALIDATION__PRODUCT_SPECIAL_REQUIREMENTS_TITLE, key: "svMixUnlockNotice", type: common_2.eNoticeType.warning, text: translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__SV_MIX_UNLOCK__NOTICE }));
        }
        if (isInstallOrActivate && selectedProducts.length > 0 && this.props.installOptions.targetLicenseDeviceID !== common_1.DUMMY_DEVICE.id) {
            if (areFixedLicensesSelected) {
                results.push(React.createElement(fixedLicenseNotice_1.default, { key: "fixedLicensesConfirm", confirmed: this.props.installOptions.fixedLicense === types_1.eInstallationConfirmationStatus.confirmed, onConfirm: () => this.onConfirm("fixedLicense") }));
            }
            if ((0, common_3.areSelectedProductsActivatedAndHaveSelectedLicenses)(selectedProducts, this.props.installOptions.targetLicenseDeviceID)) {
                results.push(React.createElement(confirmationNotice_1.default, { caption: translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__ALREADY_ACTIVATED__TITLE, key: "alreadyActivated", type: common_2.eNoticeType.warning, confirmed: this.props.installOptions.duplicatedLicenses === types_1.eInstallationConfirmationStatus.confirmed, onConfirmChanged: () => this.onConfirm("duplicatedLicenses"), text: translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__ALREADY_ACTIVATED__NOTICE }));
            }
        }
        if (this.props.installOptions.alreadyExistInstallerInPath !== types_1.eInstallationConfirmationStatus.notRequired) {
            results.push(React.createElement(confirmationNotice_1.default, { caption: translation_1.translation.VALIDATION__INSTALLER__VALIDATION_TITLE, confirmationOptions: [
                    {
                        caption: translation_1.translation.VALIDATION__INSTALLER__COMBINE,
                        automationRole: "CreateInstallerCombine"
                    },
                    {
                        caption: translation_1.translation.VALIDATION__INSTALLER__CREATE_NEW,
                        automationRole: "CreateInstallerNewName"
                    }
                ], key: "alreadyExistInstallerInPath", type: common_2.eNoticeType.warning, warnAlways: true, confirmed: this.props.installOptions.alreadyExistInstallerInPath === types_1.eInstallationConfirmationStatus.confirmed, onConfirmChanged: (choiceIndex) => this.onConfirm("alreadyExistInstallerInPath", choiceIndex), text: translation_1.translation.VALIDATION__INSTALLER__VALIDATION_MESSAGE }));
        }
        if (installRemotely && this.props.installOptions.activateLicensesOnRemoteMachine && selectedProducts.some(p => p.metadata.activated)) {
            let activatedLicenses = selectedProducts.filter(p => p.metadata.activated).map(p => p.product.name);
            if (activatedLicenses.length >= exports.MAX_PRODUCT_NAMES_IN_NOTICE) {
                activatedLicenses = [...activatedLicenses.slice(0, exports.MAX_PRODUCT_NAMES_IN_NOTICE), "..."];
            }
            results.push(React.createElement(confirmationNotice_1.default, { caption: translation_1.translation.ACTIVATED_LICENSES_IN_REMOTE_LINK, key: "activatedLicensesIncludedInLink", type: common_2.eNoticeType.warning, confirmed: this.props.installOptions.activatedLicensesIncludedInLink === types_1.eInstallationConfirmationStatus.confirmed, onConfirmChanged: () => this.onConfirm("activatedLicensesIncludedInLink"), text: (0, utils_1.stringFormat)(translation_1.translation.ACTIVATED_LICENSES_IN_REMOTE_LINK_TEXT, activatedLicenses.join(", ")) }));
        }
        let notice = (0, utils_2.renderPreventInstallationNotice)(selectedRequiresVmProducts, selectedRequiresAioProducts, hasAllowedAioProductsOnly, hasAllowedVenueProductsOnly, this.props.installOptions.installType);
        if (notice) {
            results.push(notice);
        }
        if (unsupportedOS && this.props.installOptions.installType === types_1.eSoftwareInstallOptions.install) {
            let { keys: unsupportedRepositories, showGetCompatibleVersion } = (0, common_4.getUnsupportedRepositoryInfo)(new Set(selectedProducts.map(p => p.product.repositoryKey)));
            let osDesc = `${osService_1.osService.osName} ${osService_1.osService.osVersion.major}.${osService_1.osService.osVersion.minor}`;
            let versionList = unsupportedRepositories.sort((a, b) => a - b).join(", ");
            let text = (0, utils_1.stringFormat)(translation_1.translation.VALIDATION__UNSUPPORTED_OS__NOTICE_TEXT, osDesc, versionList, unsupportedRepositories.includes(UNSUPPORTED_REPO_WITH_EXCLUSION) ? translation_1.translation.VALIDATION__UNSUPPORTED_OS__NOTICE_TEXT_EXCLUDING : "");
            results.push(React.createElement(confirmationNotice_1.default, { caption: translation_1.translation.VALIDATION__UNSUPPORTED_OS__NOTICE_CAPTION, key: "unsupportedOS", type: common_2.eNoticeType.warning, warnAlways: true, confirmed: this.props.installOptions.unsupportedOS === types_1.eInstallationConfirmationStatus.confirmed, onConfirmChanged: () => this.onConfirm("unsupportedOS"), text: text, confirmationOptions: [{
                        caption: translation_1.translation.VALIDATION__UNSUPPORTED_OS__INSTALL_ANYWAY,
                        automationRole: "UnsupportedOSInstallAnyway"
                    }] }, (showGetCompatibleVersion)
                ? React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.VALIDATION__UNSUPPORTED_OS__GET_COMPATIBLE_VERSION, uri: wavesData_1.wavesData.unsupportedOSCompatibleVersion })
                : React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.VALIDATION__UNSUPPORTED_OS__SEE_SYSTEM_REQUIREMENTS__LINK, uri: wavesData_1.wavesData.installProductsSystemRequirements })));
        }
        if (this.props.installOptions.otherUpdatesAvailable !== types_1.eInstallationConfirmationStatus.notRequired && selectedProducts.some(p => p.metadata.hasBinaryUpdate || p.metadata.hasNewContent)) {
            if (this.props.installOptions.otherUpdatesAvailable !== types_1.eInstallationConfirmationStatus.confirmed ||
                this.props.installOptions.selectAllUpdatesTogether || this.props.productCollection?.getProducts(this.props.filter)
                .some(p => p.metadata.hasBinaryUpdate && p.metadata.availability !== types_5.eAvailability.internal && !p.metadata.selected)) {
                caption = this.props.installOptions.selectAllUpdatesTogether
                    ? translation_1.translation.VALIDATION__OTHER_UPDATES_AVAILABLE_TITLE
                    : translation_1.translation.VALIDATION__OTHER_UPDATES_AVAILABLE__INSTALL_SELECTION_TITLE;
                results.push(React.createElement(confirmationNotice_1.default, { caption: caption, confirmationOptions: [
                        {
                            caption: translation_1.translation.VALIDATION__OTHER_UPDATES_AVAILABLE__INSTALL_ALL,
                            automationRole: "UpdatesInstallAll"
                        },
                        {
                            caption: translation_1.translation.VALIDATION__OTHER_UPDATES_AVAILABLE__INSTALL_SELECTION,
                            automationRole: "UpdatesInstallSelection"
                        }
                    ], key: "otherUpdatesAvailable", type: common_2.eNoticeType.warning, confirmed: this.props.installOptions.otherUpdatesAvailable === types_1.eInstallationConfirmationStatus.confirmed, onConfirmChanged: (choiceIndex) => this.onConfirm("otherUpdatesAvailable", choiceIndex), text: translation_1.translation.VALIDATION__OTHER_UPDATES_AVAILABLE_MESSAGE }));
            }
        }
        results = [...results, ...(this.props.specialNotices || [])];
        return (0, common_2.renderNoticesContainer)(this.state.noticeAnimation, results);
    }
    onLicenseTargetDeviceChanged(device) {
        this.props.onChangeInstallOptions({ ...this.props.installOptions, targetLicenseDeviceID: device ? device.id : common_1.DUMMY_DEVICE.id });
    }
    onInstallAgainStatusChange(installAgainIfRelevant) {
        this.props.onChangeInstallOptions({ ...this.props.installOptions, installAgainIfRelevant });
    }
    async onSelectTargetFolder(targetPathValidationResult) {
        let haveAnExistingInstaller = await offlineInstallerService_1.offlineInstallerService.haveInstallerInPath(targetPathValidationResult.value, this.props.installOptions.targetInstallerTitle);
        this.props.onChangeInstallOptions({
            ...this.props.installOptions, targetPath: targetPathValidationResult,
            alreadyExistInstallerInPath: haveAnExistingInstaller ? types_1.eInstallationConfirmationStatus.required : types_1.eInstallationConfirmationStatus.notRequired
        });
    }
    async onSelectInstrumentsDataFolder(instrumentPathValidation) {
        let requireSpaceValidation = this.props.productCollection && await (0, common_3.validateRequiredSpace)(this.props.productCollection, this.props.installOptions);
        this.props.onChangeInstallOptions({
            ...this.props.installOptions, instrumentsDataFolder: instrumentPathValidation,
            requireSpaceValidation: requireSpaceValidation || this.props.installOptions.requireSpaceValidation
        });
    }
    onTargetInstallerTitleChanged(title) {
        this.props.onChangeInstallOptions({ ...this.props.installOptions, targetInstallerTitle: title });
    }
    onTargetOSChanged(osType) {
        this.props.onChangeInstallOptions({ ...this.props.installOptions, targetOS: osType });
    }
    onAdminActionChanged(installationType) {
        this.props.onChangeInstallOptions({ ...this.props.installOptions, installType: installationType });
    }
    onActivationStatusChanged(activate) {
        this.props.onChangeInstallOptions({ ...this.props.installOptions, activateLicensesOnRemoteMachine: activate });
    }
    onExecuteStatusChanged(execute) {
        this.props.onChangeInstallOptions({
            ...this.props.installOptions,
            remoteExecutionOptions: { ...this.props.installOptions.remoteExecutionOptions, executeRemote: execute }
        });
    }
    async onTimeoutStatusChanged(timeout) {
        this.props.onChangeInstallOptions({
            ...this.props.installOptions,
            remoteExecutionOptions: { ...this.props.installOptions.remoteExecutionOptions, timeoutValue: timeout }
        });
        await userSettings_1.userSettings.update({ adminMode: { linkTimeout: timeout } });
    }
    onRemoteDeviceNameChanged(name) {
        this.props.onChangeInstallOptions({
            ...this.props.installOptions,
            remoteExecutionOptions: { ...this.props.installOptions.remoteExecutionOptions, targetDeviceName: name }
        });
    }
    static getUniqueSourceDevices(selectedProducts, installType) {
        let result = new Set();
        let isLicenseRelevant;
        switch (installType) {
            case types_1.eSoftwareInstallOptions.install:
            default:
                isLicenseRelevant = (l) => l.selected;
                break;
            case types_1.eSoftwareInstallOptions.uninstall:
                isLicenseRelevant = (l) => l.activatedOnThisMachine;
                break;
        }
        for (let p of selectedProducts) {
            for (let l of p.metadata.licensesMetadata) {
                if (!isLicenseRelevant(l)) {
                    continue;
                }
                result.add(l.deviceID);
            }
        }
        return result;
    }
    async appendInstallerTitleSuffix(title) {
        let suffixRegex = /_([0-9]+)$/;
        let newTitle = title || createInstaller_1.CreateInstaller.DEFAULT_NAME;
        do {
            let matches = suffixRegex.exec(newTitle);
            if (matches) {
                newTitle = newTitle.replace(suffixRegex, `_${parseInt(matches[1]) + 1}`);
            }
            else {
                newTitle = `${newTitle}_1`;
            }
        } while (await offlineInstallerService_1.offlineInstallerService.haveInstallerInPath(this.props.installOptions.targetPath.value, newTitle));
        return newTitle;
    }
    async onConfirm(confirmKey, choiceIndex) {
        let reversed = this.props.installOptions[confirmKey] === types_1.eInstallationConfirmationStatus.required ?
            types_1.eInstallationConfirmationStatus.confirmed :
            types_1.eInstallationConfirmationStatus.required;
        let newInstallOptions = { ...this.props.installOptions, [confirmKey]: reversed };
        if (confirmKey === "alreadyExistInstallerInPath" && choiceIndex === types_1.eAlreadyExistInstallerInPath.rename) {
            setTimeout(async () => {
                this.props.onChangeInstallOptions({
                    ...this.props.installOptions,
                    targetInstallerTitle: await this.appendInstallerTitleSuffix(this.props.installOptions.targetInstallerTitle)
                }, true);
                this.installerTitleInputRef?.current?.focus();
            }, CONFIRM_ANIMATION_MS);
        }
        else if (confirmKey == "otherUpdatesAvailable") {
            newInstallOptions.selectAllUpdatesTogether = (choiceIndex === types_1.eInstallUpdates.all);
        }
        if (types_1.eInstallationConfirmationStatus.confirmed) {
            this.updateScrollbar();
        }
        this.props.onChangeInstallOptions(newInstallOptions);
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
    updateScrollbar() {
        if (tour_1.tourService.isOpen) {
            return;
        }
        if (this.scrollRef.current && this.assistanceMessageRef.current) {
            this.scrollRef.current._ps.element.scrollTop = this.assistanceMessageRef.current.getBoundingClientRect().height;
        }
    }
    async marketingBannersChanged() {
        let productsMarketingLinkSmall = personalizedBannerService_1.personalizedBannerService.getProductsMarketingLinkSmall();
        this.setState({
            productsMarketingLinkSmall: productsMarketingLinkSmall ?? this.state.productsMarketingLinkSmall
        });
    }
}
exports.ProductsDrawer = ProductsDrawer;
ProductsDrawer.contextType = themeContext_1.ThemeContext;
__decorate([
    componentDecorators_1.stopEvent
], ProductsDrawer.prototype, "onSubmit", null);
__decorate([
    decorators_1.bind
], ProductsDrawer.prototype, "marketingBannersChanged", null);
