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
exports.SubscriptionSetup = void 0;
const React = __importStar(require("react"));
const simpleDialogButton_1 = require("./simpleDialogButton");
const lodash_1 = require("lodash");
const translation_1 = require("../../services/translation/translation");
const dropDownMenu_1 = require("../shared/controls/dropDownMenu");
const session_1 = require("../../session/session");
const common_1 = require("../shared/common");
const devicesService_1 = require("../../services/devices/devicesService");
const types_1 = require("../../services/devices/types");
const componentDecorators_1 = require("../shared/componentDecorators");
const types_2 = require("../../services/dialog/types");
const utils_1 = require("../../services/utils");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const openExternal_1 = require("../../services/externalProcess/openExternal");
const dialogService_1 = require("../../services/dialog/dialogService");
const osService_1 = require("../../services/os/osService");
const logger_1 = require("../../services/log/logger");
const types_3 = require("../../services/configuration/user/types");
const themeContext_1 = require("../contexts/themeContext");
const types_4 = require("../../services/configuration/central/types");
const userSettings_1 = require("../../services/configuration/user/userSettings");
const externalLink_1 = require("../shared/links/externalLink");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const types_5 = require("../../services/types");
const common_2 = require("../products/common");
const common_3 = require("../../products/common");
const imageIcon_1 = require("../shared/icons/imageIcon");
const common_4 = require("../../services/configuration/central/common");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const browseIcon_1 = __importDefault(require("../shared/icons/browseIcon"));
const switchButton_1 = __importDefault(require("../shared/controls/switchButton"));
const accessibleLabel_1 = __importDefault(require("../shared/controls/accessiblity/accessibleLabel"));
const classnames_1 = __importDefault(require("classnames"));
const requiredSpaceValidationProps_1 = __importDefault(require("../shared/controls/requiredSpaceValidationProps"));
const utils_2 = require("../utils");
const VALID_CHECK_SPACE = {
    isValid: true, value: { requiredGB: 0, availableGB: 0 }
};
class SubscriptionSetup extends React.Component {
    constructor(props) {
        super(props);
        this.titleID = (0, lodash_1.uniqueId)("lblTitle");
        this.explanationID = (0, lodash_1.uniqueId)("lblExplanation");
        this.activateRadioItemID = (0, lodash_1.uniqueId)("rgActivate");
        this.dontActivateRadioItemID = (0, lodash_1.uniqueId)("rgDontActivate");
        this.keepSettingsID = (0, lodash_1.uniqueId)("cbKeepSettingsID");
        this.samplesSwitchID = (0, lodash_1.uniqueId)("swSamples");
        this.installAllID = (0, lodash_1.uniqueId)("swInstallAll");
        this.installOnUnsupportedOSID = (0, lodash_1.uniqueId)("swInstallOnUnsupportedOS");
        let activationRequired = (this.props.action & types_2.eSubscriptionSetupAction.requireActivation) > 0;
        let installRequired = (this.props.action & (types_2.eSubscriptionSetupAction.requireSampleLibraries | types_2.eSubscriptionSetupAction.requireInstall)) > 0;
        let samplesRequired = (this.props.action & types_2.eSubscriptionSetupAction.requireSampleLibraries) > 0;
        this.state = {
            activationRequired: activationRequired,
            installRequired: installRequired,
            activateLicenses: true,
            selectedLicense: props.selectedLicense,
            targetDevice: props.targetDevice,
            installAll: true,
            sampleLibraryPath: userSettings_1.userSettings.installation.instrumentsDataFolder,
            sampleLibraryOptions: props.sampleOptions,
            shouldSaveSampleLibrarySettings: samplesRequired,
            validateSpaceResult: { ...VALID_CHECK_SPACE }
        };
    }
    async componentDidMount() {
        try {
            this.props.subscriptionCollection?.toggleSamples(this.state.sampleLibraryOptions);
            this.setState({
                ...this.state,
                validateSpaceResult: await this.checkSpace(this.state.sampleLibraryPath || userSettings_1.userSettings.installation.instrumentsDataFolder)
            });
        }
        catch (e) {
            let parsedError = types_5.CentralError.parse(e);
            logger_1.logger.warn(`${this.constructor.name}::componentDidMount failed check required space, ${parsedError.message}`);
        }
    }
    render() {
        let sbsProducts = this.props.subscriptionCollection?.products ?? session_1.session.getSubscriptionProducts();
        let currentUserMaxTier = session_1.session.metadata.subscriptionTier;
        let isDemo = !sbsProducts.some(p => p.licenses.some(l => l.existOnDisk)) &&
            (this.state.activationRequired && (currentUserMaxTier === types_4.eSubscriptionTier.none));
        let showActivationControl = this.shouldShowActivationControl(currentUserMaxTier);
        let showInstallAll = this.shouldShowInstallAll(sbsProducts);
        let iconUri = `creativeAccess/dialog-good-${this.context}.svg`;
        let continueButtonCaption = translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_CONTINUE__BUTTON;
        let title = translation_1.translation.SUBSCRIPTION_SETUP__PLEASE_REVIEW_OPTIONS__TITLE;
        let unsupportedOS = sbsProducts.length > 0 && !(0, common_4.isSystemCompatible)(osService_1.osService.osType, osService_1.osService.osVersion, [centralSettings_1.centralSettings.maxReleasedVersion]);
        if (unsupportedOS) {
            logger_1.logger.warn(`${this.constructor.name}::render incompatible OS with current version (V${centralSettings_1.centralSettings.maxReleasedVersion})`);
        }
        if (isDemo) {
            iconUri = `creativeAccess/dialog-info-${this.context}.svg`;
            continueButtonCaption = translation_1.translation.SUBSCRIPTION_SETUP__INSTALL_DEMO__BUTTON;
            title = translation_1.translation.SUBSCRIPTION_SETUP__THIS_INSTALLATION_INCLUDES__TITLE;
        }
        else if (!this.state.installRequired) {
            title = translation_1.translation.SUBSCRIPTION_SETUP__ACTIVATE_LICENSE__TITLE;
            continueButtonCaption = this.state.activateLicenses && this.state.selectedLicense ? translation_1.translation.SUBSCRIPTION__ACTIVATE__BUTTON
                : translation_1.translation.PROGRESS__CANCEL_TITLE;
            if (!this.state.activateLicenses) {
                iconUri = `creativeAccess/dialog-info-${this.context}.svg`;
            }
        }
        else {
            iconUri = `creativeAccess/dialog-good-${this.context}.svg`;
        }
        return React.createElement("form", { action: "", onSubmit: e => this.onSubmit(e) },
            React.createElement(imageIcon_1.MemoizedIcon, { imageUri: iconUri, key: "icon" }),
            React.createElement("label", { className: "title", id: this.titleID }, title),
            isDemo && React.createElement("ul", { key: "list", id: this.explanationID },
                React.createElement("li", null,
                    React.createElement(imageIcon_1.MemoizedIcon, { imageUri: `creativeAccess/check-mark-${this.context}.svg`, altText: "\u2714" }),
                    translation_1.translation.SUBSCRIPTION_SETUP__THIS_INSTALLATION_INCLUDES__LIST_1_DEMO),
                React.createElement("li", null,
                    React.createElement(imageIcon_1.MemoizedIcon, { imageUri: `creativeAccess/check-mark-${this.context}.svg`, altText: "\u2714" }),
                    translation_1.translation.SUBSCRIPTION_SETUP__THIS_INSTALLATION_INCLUDES__LIST_2)),
            showActivationControl && this.renderActivationControl(sbsProducts, showInstallAll),
            showInstallAll && !showActivationControl && React.createElement("div", { className: "installationType" }, this.renderInstallAll()),
            this.state.installRequired && (0, utils_2.isSampleLibraryEnabled)() && this.renderSampleLibraries(sbsProducts),
            unsupportedOS && this.renderUnsupportedOS(),
            this.renderActions(continueButtonCaption, unsupportedOS),
            isDemo && React.createElement("div", { className: "footnote" },
                React.createElement("label", null, translation_1.translation.SUBSCRIPTION_SETUP__INSTALL_DEMO__FOOTNOTE_1),
                React.createElement("label", { className: "decorated" }, translation_1.translation.SUBSCRIPTION_SETUP__INSTALL_DEMO__FOOTNOTE_2),
                React.createElement("label", null, translation_1.translation.SUBSCRIPTION_SETUP__INSTALL_DEMO__FOOTNOTE_3),
                React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION_SETUP__INSTALL_DEMO__FOOTNOTE_LINK, uri: wavesData_1.wavesData.subscriptionSetupFullAccessLink }),
                "."));
    }
    renderActions(continueButtonCaption, unsupportedOS) {
        let disabled = false;
        let warningMessage = null;
        if (this.state.activationRequired && this.state.activateLicenses && this.state.targetDevice?.status !== types_1.eDeviceStatus.normal) {
            if (!this.state.targetDevice) {
                warningMessage = React.createElement("div", { className: "warning" },
                    (0, utils_1.stringFormat)(translation_1.translation.SUBSCRIPTION_SETUP__NO_DEVICE__WARNING, appInformationService_1.appInformationService.name),
                    React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION_SETUP__NO_DEVICE__CONTACT_SUPPORT_LINK, className: "noDevice", uri: wavesData_1.wavesData.subscriptionSetupContactUs }),
                    ".");
            }
            else if (this.state.targetDevice.status === types_1.eDeviceStatus.unsupportedForActivation) {
                warningMessage = React.createElement("div", { className: "warning" },
                    React.createElement("label", null, translation_1.translation.SUBSCRIPTION_SETUP__UNSUPPORTED__DEVICE__WARNING_1),
                    React.createElement("label", { className: "emphasised" }, translation_1.translation.SUBSCRIPTION_SETUP__UNSUPPORTED__DEVICE__WARNING_2),
                    React.createElement("label", null, translation_1.translation.SUBSCRIPTION_SETUP__UNSUPPORTED__DEVICE__WARNING_3),
                    React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION_SETUP__UNSUPPORTED__DEVICE__LEARN_MORE, uri: wavesData_1.wavesData.subscriptionRandomMacAddress }),
                    React.createElement("label", null, translation_1.translation.SUBSCRIPTION_SETUP__UNSUPPORTED__DEVICE__WARNING_4));
            }
            else {
                warningMessage = React.createElement("div", { className: "warning" }, translation_1.translation.SUBSCRIPTION_SETUP__READONLY_DEVICE__WARNING);
            }
            disabled = true;
        }
        if (!this.state.validateSpaceResult.isValid) {
            disabled = true;
            warningMessage = React.createElement(requiredSpaceValidationProps_1.default, { validationResult: this.state.validateSpaceResult, containerClassName: "warning requiredSpace" });
        }
        if (unsupportedOS && !this.state.installOnUnsupportedOS) {
            disabled = true;
        }
        let buttonClasses = (0, classnames_1.default)("continue actionButton", { disabled });
        return React.createElement("div", { className: "actions", key: "actions", "aria-hidden": true },
            warningMessage,
            React.createElement(simpleDialogButton_1.SimpleDialogButton, { caption: continueButtonCaption, disabled: disabled, onClick: () => this.onContinueClick(), autoFocus: true, accessibility: { labelledBy: `${this.titleID} ${this.explanationID}` }, className: buttonClasses }));
    }
    renderUnsupportedOS() {
        const caption = this.props.action === types_2.eSubscriptionSetupAction.requireInstall
            ? translation_1.translation.VALIDATION__UNSUPPORTED_OS__INSTALL_ANYWAY
            : translation_1.translation.VALIDATION__UNSUPPORTED_OS__ACTIVATE_ANYWAY;
        return React.createElement("div", { className: "unsupportedOS" },
            React.createElement("label", { className: "emphasis" }, (0, utils_1.stringFormat)(translation_1.translation.SUBSCRIPTION_SETUP__UNSUPPORTED_OS__WARNING_1, osService_1.osService.osDescription)),
            React.createElement("label", null, translation_1.translation.SUBSCRIPTION_SETUP__UNSUPPORTED_OS__WARNING_2),
            React.createElement(simpleDialogButton_1.SimpleDialogButton, { caption: translation_1.translation.VALIDATION__UNSUPPORTED_OS__GET_COMPATIBLE_VERSION, className: "getCompatibleVersion", onClick: () => this.onGetCompatibleVersionClick() }),
            React.createElement(switchButton_1.default, { id: this.installOnUnsupportedOSID, checked: !!this.state.installOnUnsupportedOS, onChange: () => this.onToggleInstallOnUnsupportedOS(), caption: caption }));
    }
    renderTargetDevice() {
        let selectedIndex = undefined;
        let caption = "";
        let dropDownItems = this.getAvailableDevices().map((d, i) => {
            let selected = d.id === this.state.targetDevice?.id;
            let deviceName = devicesService_1.devicesService.getDeviceNickname(d);
            if (d.status !== types_1.eDeviceStatus.normal) {
                deviceName = React.createElement(React.Fragment, null,
                    deviceName,
                    " ",
                    React.createElement("label", { className: "status" }, d.status === types_1.eDeviceStatus.unsupportedForActivation ? translation_1.translation.SUBSCRIPTION_SETUP__UNSUPPORTED__DEVICE__TITLE
                        : translation_1.translation.SUBSCRIPTION_SETUP__READONLY_DEVICE__TITLE));
            }
            if (selected) {
                selectedIndex = i;
                caption = deviceName;
            }
            return {
                caption: deviceName,
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.image,
                imageUri: (0, common_1.getDeviceIconName)(d.type, true, false),
                onClick: () => this.onDeviceSelected(d)
            };
        });
        return React.createElement(dropDownMenu_1.DropDownMenu, { className: "targetDevice", caption: caption, items: dropDownItems, selectedIndex: selectedIndex, alignMenu: dropDownMenu_1.eDropdownMenuAlign.near, emphasizeTrigger: false });
    }
    getAvailableDevices() {
        return devicesService_1.devicesService.physicalDevices;
    }
    renderActivationControl(sbsProducts, showInstallAll) {
        let selectedLicenseIndex = undefined;
        let selectedLicenseCaption = "";
        let checkBoxCaption;
        let licenseOptions = [];
        let hiddenClass = "";
        let accessibility = {};
        if (this.state.activateLicenses && this.state.activationRequired) {
            let activatedTier = this.props.subscriptionCollection?.metadata.activatedTier ?? types_4.eSubscriptionTier.none;
            checkBoxCaption = this.state.installRequired ? translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_INSTALL_AND_ACTIVATE_LICENSE__OPTION
                : translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_ACTIVATE_LICENSE__OPTION;
            for (let sbsProduct of sbsProducts) {
                if (sbsProduct.sbsTierType <= activatedTier) {
                    continue;
                }
                let freeLicenses = sbsProduct.licenses.filter(l => l.canBeActivated);
                for (let license of freeLicenses) {
                    let selected = license.id === this.state.selectedLicense?.licenseInfo?.id;
                    let renewsExpires = (0, common_1.licenseExpirationDateToLabel)(license.renewDate ?? license.expiration, license.autoRenews);
                    let caption = React.createElement(React.Fragment, null,
                        React.createElement("label", { className: "productName", key: "productName" }, sbsProduct.name),
                        renewsExpires && React.createElement("label", { className: "date", key: "date" }, renewsExpires && `(${renewsExpires})`));
                    if (selected) {
                        selectedLicenseIndex = licenseOptions.length;
                        selectedLicenseCaption = caption;
                    }
                    licenseOptions.push({
                        caption: caption,
                        iconType: dropDownMenu_1.eDropdownMenuItemIcon.image,
                        imageUri: (0, common_1.getDeviceIconName)(types_1.eDeviceType.cloud, true, false),
                        onClick: () => this.selectLicense(license, sbsProduct)
                    });
                }
            }
        }
        else {
            checkBoxCaption = this.state.installRequired ? translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_DONT_ACTIVATE_LICENSE_JUST_INSTALL__OPTION
                : translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_DONT_ACTIVATE_KEEP_DEMO__OPTION;
            hiddenClass = "hidden";
            accessibility = { hidden: true };
        }
        return React.createElement("div", { className: `activation ${this.state.activateLicenses && this.state.activationRequired ? "" : "dontActivate"}` },
            this.state.activationRequired && React.createElement(switchButton_1.default, { checked: this.state.activateLicenses, className: "activate", id: this.activateRadioItemID, caption: checkBoxCaption, onChange: () => this.onActivateDontActivateClick() }),
            !this.state.activationRequired && React.createElement(accessibleLabel_1.default, { className: `to ${hiddenClass}`, accessibility: accessibility }, checkBoxCaption),
            React.createElement(dropDownMenu_1.DropDownMenu, { className: `selectedLicense ${hiddenClass}`, caption: selectedLicenseCaption, items: licenseOptions, selectedIndex: selectedLicenseIndex, alignMenu: dropDownMenu_1.eDropdownMenuAlign.near, emphasizeTrigger: false, accessibility: accessibility }),
            this.state.activationRequired && React.createElement(accessibleLabel_1.default, { className: `to ${hiddenClass}`, accessibility: accessibility }, translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_LICENSE_TO__TITLE),
            this.state.activateLicenses && this.state.activationRequired && this.renderTargetDevice(),
            showInstallAll && this.renderInstallAll());
    }
    renderInstallAll() {
        let caption = (this.state.installAll) ? translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_INSTALL_ALL_PLUGINS_1
            : translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_INSTALL_LOW_TIER_PLUGINS;
        let activatedTier = this.props.subscriptionCollection?.metadata.activatedTier;
        let showPartialLicenseNotice = this.state.installAll && (activatedTier === types_4.eSubscriptionTier.partial || this.state.activationRequired && this.state.activateLicenses);
        if (activatedTier === types_4.eSubscriptionTier.full) {
            return "";
        }
        return React.createElement("div", { className: "installAll" },
            React.createElement(switchButton_1.default, { checked: this.state.installAll, id: this.installAllID, caption: caption, onChange: () => this.onToggleInstallAll() }),
            showPartialLicenseNotice && React.createElement("span", { className: "demoNote" }, translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_INSTALL_ALL_PLUGINS_2));
    }
    renderSampleLibraries(sbsProducts) {
        let showDropDown;
        let checkBoxTitle;
        let includeExcludeOption;
        let selectedIndex = undefined;
        let sampleLibrariesOptions = [];
        let hiddenClass = "";
        let accessibility = {};
        let showLink = true;
        if (this.state.sampleLibraryOptions === types_3.eSampleLibraryOptions.none) {
            showDropDown = false;
            includeExcludeOption = types_3.eSampleLibraryOptions.sd;
            checkBoxTitle = translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_DONT_INCLUDE_SAMPLE_LIBRARIES__OPTION_PART_1;
            if (this.props.samplesAlreadyInstalled) {
                showLink = false;
                checkBoxTitle = `${checkBoxTitle} ${translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_SAMPLE_ALREADY_INSTALLED__TITLE}`;
            }
            else {
                checkBoxTitle = `${checkBoxTitle} ${translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_DONT_INCLUDE_SAMPLE_LIBRARIES__OPTION_PART_1_2}`;
            }
            hiddenClass = "hidden";
            accessibility = { hidden: true };
        }
        else {
            showLink = false;
            showDropDown = true;
            includeExcludeOption = types_3.eSampleLibraryOptions.none;
            checkBoxTitle = translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_INSTALL_SAMPLE_LIBRARIES__OPTION;
            let sdSize = 0;
            let sdCaption = types_3.eSampleLibraryOptions[types_3.eSampleLibraryOptions.sd].toLocaleUpperCase();
            let hdSize = 0;
            let hdCaption = types_3.eSampleLibraryOptions[types_3.eSampleLibraryOptions.hd].toLocaleUpperCase();
            let selectedTier = (this.state.installAll) ? types_4.eSubscriptionTier.full : this.state.selectedLicense?.product.sbsTierType || types_4.eSubscriptionTier.partial;
            for (let rp of sbsProducts.find(p => p.sbsTierType === selectedTier)?.relatedProducts ?? []) {
                let shared = !(0, common_3.isSeparatedRelatedProduct)(rp);
                if (shared || rp.installInfo.type & types_3.eSampleLibraryOptions.sd) {
                    sdSize += rp.installInfo.size;
                }
                if (shared || rp.installInfo.type & types_3.eSampleLibraryOptions.hd) {
                    hdSize += rp.installInfo.size;
                }
            }
            sampleLibrariesOptions.push({
                caption: (0, utils_1.stringFormat)(translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_INCLUDE_SAMPLE_LIBRARIES__OPTION, sdCaption, (0, common_1.gigabyteAsString)(sdSize)),
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.image,
                imageUri: `controls/${this.context}/sd.svg`,
                onClick: () => this.onSampleLibraryTypeClick(types_3.eSampleLibraryOptions.sd)
            }, {
                caption: (0, utils_1.stringFormat)(translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_INCLUDE_SAMPLE_LIBRARIES__OPTION, hdCaption, (0, common_1.gigabyteAsString)(hdSize)),
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.image,
                imageUri: `controls/${this.context}/hd.svg`,
                onClick: () => this.onSampleLibraryTypeClick(types_3.eSampleLibraryOptions.hd)
            });
            selectedIndex = this.state.sampleLibraryOptions === types_3.eSampleLibraryOptions.sd ? 0 : 1;
        }
        return React.createElement("div", { className: `sampleLibrary ${this.state.sampleLibraryOptions === types_3.eSampleLibraryOptions.none ? "dontIncludeSamples" : ""}` },
            React.createElement("label", { className: "title" }, translation_1.translation.SUBSCRIPTION_SETUP__SAMPLES__TITLE),
            React.createElement("div", { className: "row" },
                React.createElement(switchButton_1.default, { checked: showDropDown, className: "includeSamples", id: this.samplesSwitchID, caption: checkBoxTitle, onChange: () => this.onSampleLibraryCheckboxClick(includeExcludeOption) }),
                showLink && React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.SUBSCRIPTION__LINK_TO_SAMPLES_IN_INSTALL_DEMO, uri: wavesData_1.wavesData.downloadSamplesSubscription }),
                showLink && React.createElement("label", { className: "labelSecondPart" },
                    translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_DONT_INCLUDE_SAMPLE_LIBRARIES__OPTION_PART_2,
                    " ")),
            showDropDown &&
                React.createElement(dropDownMenu_1.DropDownMenu, { className: "sampleLibraryOptions", caption: null, items: sampleLibrariesOptions, selectedIndex: selectedIndex, alignMenu: dropDownMenu_1.eDropdownMenuAlign.near, emphasizeTrigger: false }),
            React.createElement(accessibleLabel_1.default, { className: `to ${hiddenClass}`, accessibility: accessibility }, translation_1.translation.SUBSCRIPTION_SETUP__DIALOG_INSTALL_SAMPLE_LIBRARIES_TO_THIS_LOCATION_TITLE),
            React.createElement("label", { className: `path ${hiddenClass}`, title: this.state.sampleLibraryPath, "aria-hidden": true },
                React.createElement(browseIcon_1.default, { onClick: e => this.onInstrumentDataFolderBrowseClick(e), path: this.state.sampleLibraryPath }),
                this.state.sampleLibraryPath),
            React.createElement("button", { className: `browsePath nondescript ${hiddenClass}`, onClick: e => this.onInstrumentFolderChangeClick(e), tabIndex: common_1.TAB_INDEX_AUTO, "aria-hidden": !!hiddenClass, "aria-label": `${translation_1.translation.SETTINGS__SAMPLE_LIBRARIES_DATA_FOLDER_TITLE}} ${this.state.sampleLibraryPath}`, "aria-roledescription": (0, utils_1.stringFormat)(translation_1.translation.SETTINGS__FORM_BUTTON__ACCESSIBILITY, translation_1.translation.SETTINGS__BROWSE_TITLE) }, translation_1.translation.SETTINGS__BROWSE_TITLE));
    }
    onSubmit(_) {
        return false;
    }
    onContinueClick() {
        let resultObject = {
            selectedLicense: this.state.activateLicenses ? this.state.selectedLicense : undefined,
            targetDevice: this.state.activateLicenses ? this.state.targetDevice : undefined,
            installAll: this.shouldInstallAll(),
            sampleLibraryPath: this.state.shouldSaveSampleLibrarySettings ? this.state.sampleLibraryPath : undefined,
            sampleLibraryOptions: this.state.shouldSaveSampleLibrarySettings ? this.state.sampleLibraryOptions : types_3.eSampleLibraryOptions.none
        };
        this.props.close({ resultType: types_2.eDialogResult.ok, resultObject });
    }
    async onGetCompatibleVersionClick() {
        await openExternal_1.openExternal.open(wavesData_1.wavesData.unsupportedOSWCACompatibleVersion);
    }
    onDeviceSelected(device) {
        this.setState({ ...this.state, targetDevice: device });
    }
    static async makePathIfNeeded(path) {
        let exists = await osService_1.osService.exists(path);
        if (!exists) {
            logger_1.logger.info("SubscriptionSetup::makePathIfNeeded creating", path);
            try {
                await osService_1.osService.makePath(path);
            }
            catch (e) {
                logger_1.logger.error("SubscriptionSetup::makePathIfNeeded has failed to create path", path);
            }
        }
    }
    onInstrumentDataFolderBrowseClick(_) {
        this.state.sampleLibraryPath && openExternal_1.openExternal.browse(this.state.sampleLibraryPath);
    }
    async onInstrumentFolderChangeClick(_) {
        this.state.sampleLibraryPath && await SubscriptionSetup.makePathIfNeeded(this.state.sampleLibraryPath);
        let selectedPath = await dialogService_1.dialogService.selectFolder({ origin: this.state.sampleLibraryPath || "." });
        if (!selectedPath) {
            return;
        }
        if (!selectedPath.endsWith(wavesData_1.wavesData.sampleLibrariesSuffix)) {
            selectedPath = osService_1.osService.concatPath(selectedPath, wavesData_1.wavesData.sampleLibrariesSuffix);
        }
        if (this.state.sampleLibraryPath === selectedPath) {
            return;
        }
        if (!await osService_1.osService.isPathWritable(selectedPath) &&
            !await osService_1.osService.makePath(selectedPath) &&
            !osService_1.osService.makeWritable(selectedPath)) {
            return;
        }
        this.setState({
            ...this.state, sampleLibraryPath: selectedPath,
            shouldSaveSampleLibrarySettings: true, validateSpaceResult: await this.checkSpace(selectedPath)
        });
    }
    selectLicense(l, p) {
        this.setState({ ...this.state, selectedLicense: { licenseInfo: l, product: p } });
    }
    async onSampleLibraryCheckboxClick(sampleLibraryOptions) {
        await this.onSampleLibraryTypeClick(sampleLibraryOptions);
    }
    async onSampleLibraryTypeClick(sampleLibraryOptions) {
        this.props.subscriptionCollection?.toggleSamples(sampleLibraryOptions);
        this.setState({
            ...this.state, sampleLibraryOptions: sampleLibraryOptions, shouldSaveSampleLibrarySettings: true,
            validateSpaceResult: await this.checkSpace(this.state.sampleLibraryPath || userSettings_1.userSettings.installation.instrumentsDataFolder)
        });
    }
    onActivateDontActivateClick() {
        this.setState({ ...this.state, activateLicenses: !this.state.activateLicenses });
    }
    async onToggleInstallAll() {
        let installAll = !this.state.installAll;
        this.setState({ ...this.state, installAll,
            validateSpaceResult: await this.checkSpace(this.state.sampleLibraryPath || userSettings_1.userSettings.installation.instrumentsDataFolder, installAll) });
    }
    onToggleInstallOnUnsupportedOS() {
        this.setState({ ...this.state, installOnUnsupportedOS: !this.state.installOnUnsupportedOS });
    }
    async checkSpace(sampleLibraryPath, installAll) {
        let installAllSet = installAll ?? this.state.installAll;
        let selectedProduct = (!installAllSet) ? this.state.selectedLicense?.product : undefined;
        let requiredSpace = this.props.subscriptionCollection?.getRequiredSpace(selectedProduct);
        if (!requiredSpace) {
            logger_1.logger.warn(`${this.constructor.name}::checkSpace could not get required space`);
            return { ...VALID_CHECK_SPACE };
        }
        return (0, common_2.validateRequiredSpaceForSubscription)(requiredSpace, session_1.session.mainDevice?.path ?? "", sampleLibraryPath);
    }
    shouldShowActivationControl(currentUserMaxTier) {
        return this.state.activationRequired && [types_4.eSubscriptionTier.partial, types_4.eSubscriptionTier.full].includes(currentUserMaxTier);
    }
    shouldShowInstallAll(sbsProducts) {
        let hasPartial;
        if (!this.state.installRequired) {
            return false;
        }
        if (this.state.activationRequired && this.state.selectedLicense?.product.sbsTierType === types_4.eSubscriptionTier.partial) {
            return true;
        }
        else {
            sbsProducts ??= this.props.subscriptionCollection?.products ?? session_1.session.getSubscriptionProducts();
            hasPartial = sbsProducts.some(p => p.sbsTierType === types_4.eSubscriptionTier.partial && p.licenses.length > 0);
            return hasPartial && (!this.state.activationRequired || !this.state.activateLicenses);
        }
    }
    shouldInstallAll() {
        if (this.shouldShowInstallAll() && this.state.installAll) {
            return true;
        }
        return this.state.selectedLicense?.product.sbsTierType === types_4.eSubscriptionTier.full ||
            !this.state.selectedLicense && this.props.subscriptionCollection?.metadata.activatedTier !== types_4.eSubscriptionTier.partial;
    }
}
exports.SubscriptionSetup = SubscriptionSetup;
SubscriptionSetup.contextType = themeContext_1.ThemeContext;
__decorate([
    componentDecorators_1.stopEvent
], SubscriptionSetup.prototype, "onSubmit", null);
__decorate([
    componentDecorators_1.stopEvent
], SubscriptionSetup.prototype, "onInstrumentDataFolderBrowseClick", null);
__decorate([
    componentDecorators_1.stopEvent
], SubscriptionSetup.prototype, "onInstrumentFolderChangeClick", null);
