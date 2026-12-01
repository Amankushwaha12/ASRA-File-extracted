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
exports.Settings = void 0;
const React = __importStar(require("react"));
const semver_1 = require("semver");
const types_1 = require("../../services/dialog/types");
const types_2 = require("../../services/log/types");
const logger_1 = require("../../services/log/logger");
const utils_1 = require("../../services/utils");
const osService_1 = require("../../services/os/osService");
const userSettings_1 = require("../../services/configuration/user/userSettings");
const dialogService_1 = require("../../services/dialog/dialogService");
const actions_1 = require("../../services/dialog/actions");
const componentDecorators_1 = require("../shared/componentDecorators");
const session_1 = require("../../session/session");
const common_1 = require("../../session/common");
const types_3 = require("../../products/types");
const product_1 = require("../../products/product");
const header_1 = require("../shared/controls/header");
const settingsFormComboDialog_1 = require("./components/settingsFormComboDialog");
const translation_1 = require("../../services/translation/translation");
const types_4 = require("../../services/types");
const types_5 = require("../../services/version/types");
const common_2 = require("../../products/common");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const types_6 = require("../../services/centralProcesses/types");
const types_7 = require("../../services/os/types");
const common_3 = require("../../services/instl/common");
const scrollbar_1 = __importDefault(require("../shared/controls/scrollbar"));
const dropDownMenu_1 = require("../shared/controls/dropDownMenu");
const common_4 = require("../shared/common");
const common_5 = require("../shared/drawer/common");
const common_6 = require("../main/common");
const cleanup_1 = require("../../services/cleanup/cleanup");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const types_8 = require("../../services/theme/types");
const roundedCheckbox_1 = require("../shared/controls/roundedCheckbox");
const settingsRepositoryEditor_1 = require("./components/settingsRepositoryEditor");
const settingsSelectFolder_1 = require("./shared/settingsSelectFolder");
const decorators_1 = require("../../services/decorators/decorators");
const themeService_1 = require("../../services/theme/themeService");
const types_9 = require("../../session/behaviours/types");
const externalLink_1 = require("../shared/links/externalLink");
const showstoppersValidatorWithDialog_1 = require("../../services/centralProcesses/validators/showstoppersValidatorWithDialog");
const utils_2 = require("../utils");
const onlineSubscriptionReadyProductsCollection_1 = require("../products/online/onlineSubscriptionReadyProductsCollection");
const personalizedBannerService_1 = require("../../services/marketing/personalizedBannerService");
const uiHelpers_1 = require("../shared/uiHelpers");
const productGuidsStore_1 = require("../../products/stores/productGuidsStore");
const types_10 = require("../../session/types");
const settingsFormButton_1 = __importDefault(require("./components/settingsFormButton"));
const settingsFormCheckboxRow_1 = __importDefault(require("./components/settingsFormCheckboxRow"));
const settingsFormGroup_1 = __importDefault(require("./components/settingsFormGroup"));
const bannerDrawer_1 = __importDefault(require("../shared/drawer/bannerDrawer"));
const coexistenceConfirmation_1 = __importDefault(require("../dialogs/coexistenceConfirmation"));
const clearCacheConfirmation_1 = __importDefault(require("../dialogs/clearCacheConfirmation"));
const completeCleanupConfirmation_1 = __importDefault(require("../dialogs/completeCleanupConfirmation"));
const repairConfirmation_1 = __importDefault(require("../dialogs/repairConfirmation"));
const settingsFormTheme_1 = __importDefault(require("./components/settingsFormTheme"));
const settingsTargetDevice_1 = __importDefault(require("./shared/settingsTargetDevice"));
const assistanceModeConfirmation_1 = __importDefault(require("../dialogs/assistanceModeConfirmation"));
const openCloseToggle_1 = __importDefault(require("../shared/icons/openCloseToggle"));
const REPO_EDIT_WAIT_MS = 250;
const DEFAULT_VERSION_ID = 9381;
const DEFAULT_LEGACY_VERSION_ID = 6954;
class Settings extends React.Component {
    constructor(props) {
        super(props);
        this.sessionDataChangedListenerID = 0;
        this.knownInstalledPlugins = new Set();
        this.knownInstalledApps = false;
        this.illugenInstalled = false;
        this.state = Settings.getDefaultState();
    }
    static getDefaultState() {
        return {
            repairAvailable: false,
            selectedItemsToUninstall: [],
            wavesCacheSize: 0,
            includeSysInfo: false,
            showAdvancedSettings: false,
            settingsMarketingLinkLarge: ""
        };
    }
    async componentDidMount() {
        this.sessionDataChangedListenerID = session_1.session.onScanFinish.subscribe(p => this.onSessionDataChanged(p.products));
        await this.onSessionDataChanged(session_1.session.getProductCollection());
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(this.marketingBannersChanged);
    }
    componentWillUnmount() {
        this.sessionDataChangedListenerID && session_1.session.onScanFinish.unsubscribeByID(this.sessionDataChangedListenerID);
        this.sessionDataChangedListenerID = 0;
        personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribe(this.marketingBannersChanged);
    }
    render() {
        return React.createElement("div", { className: `${(0, common_6.getViewClassName)(common_6.MAIN_VIEWS.settings)} drawerShown hotspotContainer`, "data-tour-id": common_6.MAIN_VIEWS.settings.tourID },
            React.createElement(header_1.Header, { title: common_6.MAIN_VIEWS.settings.text }),
            React.createElement(scrollbar_1.default, null,
                React.createElement("form", { className: "settingsForm", action: "", onSubmit: e => this.onSubmit(e) },
                    React.createElement(settingsFormGroup_1.default, { title: translation_1.translation.SETTINGS__GENERAL_TITLE }, this.renderTheme()),
                    React.createElement(settingsFormGroup_1.default, { title: translation_1.translation.SETTINGS__LOCATIONS_TITLE },
                        (0, utils_2.isSampleLibraryEnabled)() && React.createElement(settingsSelectFolder_1.SettingsSelectFolder, { path: userSettings_1.userSettings.installation.instrumentsDataFolder, title: translation_1.translation.SETTINGS__SAMPLE_LIBRARIES_DATA_FOLDER_TITLE, tooltip: translation_1.translation.SETTINGS__SAMPLE_LIBRARIES_DATA_FOLDER_TOOLTIP, onBrowse: e => this.onInstrumentDataFolderClick(e) }),
                        React.createElement(settingsTargetDevice_1.default, { caption: translation_1.translation.SETTINGS__DEFAULT_LICENSE_DEVICE_TITLE, onDeviceChanged: deviceID => this.onDefaultLicenseDeviceChanged(deviceID) })),
                    React.createElement(settingsFormGroup_1.default, { title: translation_1.translation.SETTINGS__PRIVACY_SETTINGS_GROUP__TITLE, className: "advancedSettings" }, this.rendererPrivacyAgreement()),
                    React.createElement(settingsFormGroup_1.default, { title: translation_1.translation.SETTINGS__MAINTENANCE_GROUP__TITLE },
                        this.renderUninstall(),
                        (this.knownInstalledPlugins.size > 0 || this.knownInstalledApps) && this.renderRepair(),
                        this.renderCompleteCleanup(),
                        this.renderVersionOrganizer(),
                        this.renderInstallNksForAllPlugins(),
                        this.renderPermissionFixer(),
                        this.renderClearCache(),
                        this.rendererZip(),
                        this.rendererDiagnosisReport()),
                    this.renderAdvancedMode())),
            React.createElement(bannerDrawer_1.default, { specialsUri: this.state.settingsMarketingLinkLarge, marketingBannerType: common_5.eMarketingBannerType.large }));
    }
    renderLogLevel() {
        let logLevelOptions = [types_2.eLogCategory.error, types_2.eLogCategory.warning, types_2.eLogCategory.info];
        if ((0, utils_1.isDev)() || userSettings_1.userSettings.advancedMode.showAdvancedSettings) {
            logLevelOptions.push(types_2.eLogCategory.verbose);
        }
        let options = logLevelOptions.map(level => {
            return {
                value: types_2.eLogCategory[level],
                caption: (0, utils_1.capitalizeFirstLetter)(types_2.eLogCategory[level]),
                selected: level === userSettings_1.userSettings.log.minLogCategory
            };
        });
        return React.createElement(settingsFormComboDialog_1.SettingsFormComboDialog, { caption: translation_1.translation.SETTINGS__LOG_LEVEL_TITLE, options: options, placeHolder: translation_1.translation.SETTINGS__PLEASE_SELECT_LOG_LEVEL_TITLE, selectedIndex: Math.max(logLevelOptions.indexOf(userSettings_1.userSettings.log.minLogCategory), 0), onChanged: v => this.onLogLevelChanged(v[0]) });
    }
    renderTheme() {
        return React.createElement(settingsFormTheme_1.default, { theme: userSettings_1.userSettings.theme.themeCategory, onChange: theme => this.onThemeCategoryChanged(theme) });
    }
    renderUninstall() {
        let productsToUninstall = this.getProductsToUninstall();
        let options = productsToUninstall.map(uninstallItem => {
            return {
                value: uninstallItem.name,
                caption: uninstallItem.name,
                selected: this.state.selectedItemsToUninstall.some(x => x === uninstallItem.name)
            };
        });
        options.push({
            value: translation_1.translation.GENERAL__FILTER_ALL__TITLE,
            caption: translation_1.translation.GENERAL__FILTER_ALL__TITLE,
            isSelectAll: true
        });
        return React.createElement(settingsFormComboDialog_1.SettingsFormComboDialog, { caption: translation_1.translation.SETTINGS__UNINSTALL_TITLE, options: options, className: "uninstall", placeHolder: translation_1.translation.SETTINGS__SELECT_AN_OPTION__TITLE, accessibility: { label: translation_1.translation.SETTINGS__UNINSTALL_TITLE__ACCESSIBILITY }, multiSelect: true, alignMenu: dropDownMenu_1.eDropdownMenuAlign.near, onChanged: selectedValues => this.onUninstallSelectedItemsChanged(selectedValues) },
            React.createElement("button", { disabled: this.state.selectedItemsToUninstall.length === 0, className: "nondescript", onClick: e => this.onUninstallClick(e, productsToUninstall) }, translation_1.translation.SETTINGS__UNINSTALL_TITLE));
    }
    renderRepair() {
        return React.createElement(settingsFormButton_1.default, { caption: translation_1.translation.SETTINGS__REPAIR_TITLE, className: "repair", onClick: e => this.onRepairClick(e), buttonCaption: translation_1.translation.SETTINGS__REPAIR_TITLE });
    }
    renderCompleteCleanup() {
        if (osService_1.osService.metadata.isAIO && !userSettings_1.userSettings.advancedMode.allowAioRequiredProductsInstallation) {
            return "";
        }
        return React.createElement(settingsFormButton_1.default, { caption: translation_1.translation.SETTINGS__COMPLETE_CLEANUP__TITLE, subCaption: `(${translation_1.translation.SETTINGS__CENTRAL_WILL_RESTART})`, className: "completeCleanup", onClick: e => this.onCleanupClick(e), tooltip: translation_1.translation.SETTINGS__COMPLETE_CLEANUP_TOOLTIP, buttonCaption: translation_1.translation.SETTINGS__COMPLETE_CLEANUP__BUTTON_TITLE });
    }
    renderVersionOrganizer() {
        return React.createElement(settingsFormButton_1.default, { caption: translation_1.translation.SETTINGS__VERSION_ORGANIZER__TITLE, className: "versionOrganizer", onClick: e => this.onVersionOrganizerClick(e), tooltip: translation_1.translation.SETTINGS__VERSION_ORGANIZER__TOOLTIP, buttonCaption: translation_1.translation.SETTINGS__VERSION_ORGANIZER__START_BUTTON_TITLE });
    }
    renderPermissionFixer() {
        return React.createElement(settingsFormButton_1.default, { caption: translation_1.translation.SETTINGS__FIX_PERMISSION_AND_OWNER__TITLE, className: "permissionFixer", onClick: e => this.onPermissionFixerClick(e), tooltip: translation_1.translation.SETTINGS__FIX_PERMISSION_AND_OWNER__TOOLTIP, buttonCaption: translation_1.translation.SETTINGS__FIX_PERMISSION_AND_OWNER__BUTTON_TITLE });
    }
    renderInstallNksForAllPlugins() {
        if (centralSettings_1.centralSettings.nksMappingsVersionID <= 0) {
            return "";
        }
        return React.createElement(settingsFormButton_1.default, { caption: translation_1.translation.SETTINGS__INSTALL_NKS__TITLE, tooltip: translation_1.translation.SETTINGS__INSTALL_NKS__TOOLTIP, className: "installNksForAllPlugins", onClick: e => this.onInstallNksForAllPluginsClick(e), buttonCaption: translation_1.translation.SETTINGS__INSTALL_NKS__BUTTON_TITLE });
    }
    renderClearCache() {
        return React.createElement(settingsFormButton_1.default, { caption: translation_1.translation.SETTINGS__CLEAR_CACHE_TITLE, tooltip: translation_1.translation.SETTINGS__CLEAR_CACHE_TOOLTIP, className: "clearCache", subCaption: `${(0, common_4.gigabyteAsString)(this.state.wavesCacheSize)} (${translation_1.translation.SETTINGS__CENTRAL_WILL_RESTART})`, onClick: e => this.onClearCache(e), buttonCaption: translation_1.translation.SETTINGS__CLEAR_TITLE });
    }
    rendererZip() {
        return React.createElement(settingsFormButton_1.default, { caption: translation_1.translation.SETTINGS__COMPRESS_DUMP_FOLDER__TITLE, className: "zipLogs", tooltip: translation_1.translation.SETTINGS__COMPRESS_DUMP_FOLDER__TOOLTIP, buttonCaption: translation_1.translation.SETTINGS__COMPRESS_DUMP__ACTION, onClick: e => this.onZipLogsClick(e) },
            React.createElement(roundedCheckbox_1.RoundedCheckbox, { caption: translation_1.translation.SETTINGS__COMPRESS_DUMP__INCLUDE_SYS_INFO, focus: common_4.FOCUSABLE, accessibility: { label: translation_1.translation.SETTINGS__COMPRESS_DUMP__INCLUDE_SYS_INFO }, checked: this.state.includeSysInfo, onClick: () => this.onIncludeSysInfoClick() }));
    }
    rendererDiagnosisReport() {
        return React.createElement(settingsFormButton_1.default, { caption: translation_1.translation.SETTINGS__RUN_DIAGNOSIS_REPORT__TITLE, className: "osPermissionReset", buttonCaption: translation_1.translation.SETTINGS__RUN_DIAGNOSIS_REPORT__ACTION, onClick: e => this.onDiagnosisClick(e) });
    }
    rendererPrivacyAgreement() {
        let accessibility = {
            ariaDescribedBy: translation_1.translation.SETTINGS__ALLOW_DATA_COLLECTION__ACCESSIBILITY_DESCRIPTION,
            label: translation_1.translation.SETTINGS__ALLOW_DATA_COLLECTION__ACCESSIBILITY_TITLE
        };
        let id = "cbPrivacyApproval";
        return React.createElement(settingsFormCheckboxRow_1.default, { accessibility: accessibility, disabled: !session_1.session.currentlyLoggedIn, caption: translation_1.translation.SETTINGS__REVOKE_PRIVACY_AGREEMENT__TITLE, value: session_1.session.currentUserDetails?.consentType === types_9.eConsentType.optInApproved, id: id, tabstopSlider: true, onChanged: v => this.onOptInChange(v) },
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SETTINGS__PRIVACY_LEARN_MORE, uri: wavesData_1.wavesData.settingsUsageDataTracking, accessibility: { label: `${translation_1.translation.SETTINGS__REVOKE_PRIVACY_AGREEMENT__TITLE} ${translation_1.translation.SETTINGS__PRIVACY_LEARN_MORE}` } }));
    }
    renderAdvancedMode() {
        let showAdvancedMode = userSettings_1.userSettings.advancedMode.showAdvancedSettings;
        let openCloseToggle = React.createElement(openCloseToggle_1.default, { open: !this.state.showAdvancedSettings, onClick: () => this.setState({ ...this.state, showAdvancedSettings: !this.state.showAdvancedSettings }) });
        let assistanceModeToggle = React.createElement(settingsFormCheckboxRow_1.default, { disabled: !session_1.session.currentlyLoggedIn, caption: `${translation_1.translation.ASSISTANCE_MODE_SETTINGS_CAPTION_TITLE} (${translation_1.translation.SETTINGS__CENTRAL_WILL_RESTART})`, value: userSettings_1.userSettings.advancedMode.remoteAssistance, onChanged: v => this.onChangeAssistanceMode(v) });
        return React.createElement(settingsFormGroup_1.default, { title: translation_1.translation.SETTINGS__ADVANCED_SETTINGS_GROUP__TITLE, titleChild: openCloseToggle, className: "advancedSettings" }, this.state.showAdvancedSettings && (showAdvancedMode ? React.createElement(React.Fragment, null,
            this.renderLogLevel(),
            React.createElement(settingsRepositoryEditor_1.SettingsRepositoryEditor, { onRepositoryRequirementChanges: r => this.onRepositoryRequirementChanges(r), onRestoreDefaultsClick: () => this.onRepositoryRequirementsRestoreDefaults() }),
            React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__HANDLE_RELATED_PRODUCTS_BY_DEFAULT, value: userSettings_1.userSettings.advancedMode.handleRelatedProductsByDefault, onChanged: v => this.changeAdvancedSettingsKey("handleRelatedProductsByDefault", v) }),
            React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__ENABLE_BOTH_SAMPLE_TYPES_INSTALLATION, value: userSettings_1.userSettings.advancedMode.enableBothSampleTypesInstallation, onChanged: v => this.changeAdvancedSettingsKey("enableBothSampleTypesInstallation", v) }),
            React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__SHOW_SELECT_ALL_FOR_ALL_PRODUCTS, value: userSettings_1.userSettings.advancedMode.showSelectAllForAllProducts, onChanged: v => this.changeAdvancedSettingsKey("showSelectAllForAllProducts", v) }),
            React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__LIMIT_NUMBER_OF_DOWNLOADS, value: userSettings_1.userSettings.installation.useLessDownloadProcesses, onChanged: v => this.onToggleUseLessDownloadProcesses(v) }),
            React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__USE_SINGLE_ID_FOR_OPERATIONS, value: userSettings_1.userSettings.advancedMode.useSingleID, onChanged: v => this.changeAdvancedSettingsKey("useSingleID", v) }),
            React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__RUN_VERSION_ORGANIZER_AUTOMATICALLY, value: userSettings_1.userSettings.advancedMode.runVersionManagerAutomatically, onChanged: v => this.changeAdvancedSettingsKey("runVersionManagerAutomatically", v) }),
            assistanceModeToggle,
            React.createElement(settingsFormCheckboxRow_1.default, { caption: (0, utils_1.stringFormat)(translation_1.translation.SETTINGS__SHOW_WARN_ON_OUTDATED_VERSION__MESSAGE, appInformationService_1.appInformationService.name), value: userSettings_1.userSettings.advancedMode.warnOnOutdatedVersion, onChanged: v => this.changeAdvancedSettingsKey("warnOnOutdatedVersion", v) }),
            React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__SHOW_EXIT_CENTRAL_BUTTON, value: userSettings_1.userSettings.advancedMode.showExitOnProcessDone, onChanged: v => this.changeAdvancedSettingsKey("showExitOnProcessDone", v) }),
            React.createElement(settingsSelectFolder_1.SettingsSelectFolder, { path: userSettings_1.userSettings.advancedMode.dynamicDataFolder, tooltip: translation_1.translation.SETTINGS__DYNAMIC_DATA_FOLDER_TOOLTIP, title: translation_1.translation.SETTINGS__DYNAMIC_DATA_FOLDER_TITLE, onBrowse: e => this.onDynamicDataFolderClick(e) }),
            osService_1.osService.osType === types_7.eOSType.mac &&
                React.createElement(settingsFormButton_1.default, { caption: (0, utils_1.stringFormat)(translation_1.translation.SETTINGS__RESET_CENTRAL_PERMISSIONS__TITLE, appInformationService_1.appInformationService.name), className: "osPermissionReset", buttonCaption: translation_1.translation.SETTINGS__RESET_CENTRAL_PERMISSIONS__ACTION, onClick: e => this.onResetPermissionsClick(e) }),
            osService_1.osService.osType === types_7.eOSType.mac &&
                React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__CHECK_OS_USERNAME_CHANGE_ON_STARTUP__MESSAGE, value: userSettings_1.userSettings.advancedMode.checkOSUsernameOnLaunch, onChanged: v => this.changeAdvancedSettingsKey("checkOSUsernameOnLaunch", v) }),
            React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__USE_STYLE_OVERRIDE__TITLE, value: userSettings_1.userSettings.advancedMode.useStyleOverrides, onChanged: v => this.onStyleOverrideChange(v) }),
            React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__CURL_EXTERNAL_PARALLEL__TITLE, value: userSettings_1.userSettings.advancedMode.curlExternalParallel, onChanged: v => this.changeAdvancedSettingsKey("curlExternalParallel", v) }),
            osService_1.osService.osType === types_7.eOSType.windows &&
                React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__ALLOW_INSTALL_AND_ACTIVATE_VM_REQUIRES_PRODUCTS, value: userSettings_1.userSettings.advancedMode.allowVmRequiredProductsInstallation, onChanged: v => this.changeAdvancedSettingsKey("allowVmRequiredProductsInstallation", v) }),
            osService_1.osService.osType === types_7.eOSType.windows &&
                React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__ALLOW_INSTALL_AND_ACTIVATE_AIO_REQUIRES_PRODUCTS, value: userSettings_1.userSettings.advancedMode.allowAioRequiredProductsInstallation, onChanged: v => this.changeAdvancedSettingsKey("allowAioRequiredProductsInstallation", v) }),
            React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__DISABLE_BI_INFORMATION_COLLECTION, value: userSettings_1.userSettings.advancedMode.disableBIInformationCollection, onChanged: v => this.onBICollectionChange(v) }),
            React.createElement(settingsFormCheckboxRow_1.default, { caption: translation_1.translation.SETTINGS__ADVANCED_MODE_TOGGLE, value: showAdvancedMode, onChanged: _ => this.changeAdvancedSettingsKey("showAdvancedSettings", false) })) : assistanceModeToggle));
    }
    async onRepositoryRequirementChanges(repositoryRequirement) {
        userSettings_1.userSettings.advancedMode.repositoryOverrides[repositoryRequirement.repositoryKey] = repositoryRequirement;
        centralSettings_1.centralSettings.overrideRepositoryInformation(userSettings_1.userSettings, []);
        await this.saveUserSettingsAndRefresh({ advancedMode: userSettings_1.userSettings.advancedMode });
        await (0, utils_1.sleep)(REPO_EDIT_WAIT_MS);
        session_1.session.currentlyLoggedIn && await session_1.session.refresh("Repository settings edited");
    }
    async onRepositoryRequirementsRestoreDefaults() {
        centralSettings_1.centralSettings.onlineProducts.forEach(op => delete userSettings_1.userSettings.advancedMode.repositoryOverrides[op.repositoryKey]);
        centralSettings_1.centralSettings.restoreRepositoryInformation();
        await this.saveUserSettingsAndRefresh({ advancedMode: userSettings_1.userSettings.advancedMode });
        session_1.session.currentlyLoggedIn && await session_1.session.refresh("Reset repository information");
    }
    async changeAdvancedSettingsKey(key, newValue) {
        if (userSettings_1.userSettings.advancedMode[key] !== newValue) {
            let advancedMode = { ...userSettings_1.userSettings.advancedMode, [key]: newValue };
            await this.saveUserSettingsAndRefresh({ advancedMode });
        }
    }
    async saveUserSettingsAndRefresh(data) {
        try {
            await userSettings_1.userSettings.update(data);
            this.setState({ ...this.state });
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::saveUserSettingsAndRefresh failed to save user settings`, types_4.CentralError.parse(e));
        }
    }
    async onToggleUseLessDownloadProcesses(useLessDownloadProcesses) {
        if (userSettings_1.userSettings.installation.useLessDownloadProcesses !== useLessDownloadProcesses) {
            let installation = { ...userSettings_1.userSettings.installation, useLessDownloadProcesses: useLessDownloadProcesses };
            await this.saveUserSettingsAndRefresh({ installation });
        }
    }
    async onLogLevelChanged(selectedLogLevelKey) {
        let selectedLevel = types_2.eLogCategory[selectedLogLevelKey];
        if (userSettings_1.userSettings.log.minLogCategory !== selectedLevel) {
            let log = { ...userSettings_1.userSettings.log, minLogCategory: selectedLevel };
            await this.saveUserSettingsAndRefresh({ log });
        }
    }
    async onThemeCategoryChanged(selectedThemeCategory) {
        let selectedCategory = types_8.eThemeCategory[selectedThemeCategory];
        if (userSettings_1.userSettings.theme.themeCategory !== selectedCategory) {
            let theme = { ...userSettings_1.userSettings.theme, themeCategory: selectedCategory };
            await this.saveUserSettingsAndRefresh({ theme });
        }
    }
    static hasLegacyProducts(repository) {
        try {
            let matches = osService_1.osService.searchSync(osService_1.osService.concatPath(osService_1.osService.wavesSoftwareRootPath, `Plug-Ins V${repository}`, "*.bundle"), osService_1.osService.concatPath(osService_1.osService.wavesSoftwareRootPath, `Plug-Ins V${repository}`, "WavesLib*.*"));
            return matches?.some(m => m.length > 0);
        }
        catch {
            logger_1.logger.warn(`Settings::hasLegacyProducts could not access legacy plugins folder`);
        }
        return false;
    }
    static treatV10ProductsAsLegacy() {
        let result = false;
        try {
            let latestIndexFilePath = osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Central", "V10", common_3.INDEX_FILE);
            if (osService_1.osService.existsSync(latestIndexFilePath)) {
                let content = osService_1.osService.readFileSync(latestIndexFilePath);
                let matches = common_3.INSTL_MINIMAL_VERSION_REGEX.exec(content);
                if (matches && matches.length > 1) {
                    let existingVersion = (0, semver_1.coerce)((matches[1].replace(/\s+/g, "").replace(/,/g, ".")));
                    if (existingVersion && (0, semver_1.satisfies)(existingVersion, common_3.MIGRATE_VERSION_PATTERN)) {
                        result = true;
                    }
                }
            }
        }
        catch (e) {
            let parsedError = types_4.CentralError.parse(e);
            logger_1.logger.error("Settings::treatV10ProductsAsLegacy failed, treat v10 as latest", parsedError);
        }
        return result;
    }
    onUninstallSelectedItemsChanged(selectedItems) {
        this.setState({ ...this.state, selectedItemsToUninstall: selectedItems });
    }
    async onUninstallClick(_, knownProductsToUninstall) {
        if (this.state.selectedItemsToUninstall.length === 0) {
            return;
        }
        let productsToUninstall = knownProductsToUninstall.filter(p => this.state.selectedItemsToUninstall.includes(p.name));
        if (productsToUninstall.some(p => p.hasGuid(common_2.UNINSTALL_GUIDS.applications))) {
            let uninstallRepos = [...centralSettings_1.centralSettings.onlineProducts, ...centralSettings_1.centralSettings.legacyProducts]
                .filter(r => r.repositoryKey > centralSettings_1.centralSettings.mixedMajorVersion)
                .map(r => r.repositoryKey)
                .sort();
            let treatLatestAsLegacy = Settings.treatV10ProductsAsLegacy();
            for (let repoToUninstall of uninstallRepos) {
                productsToUninstall.push(...this.getUninstallApplications(repoToUninstall, false));
            }
            let legacyApplications = this.getUninstallApplications(centralSettings_1.centralSettings.mixedMajorVersion, treatLatestAsLegacy);
            if (this.knownInstalledPlugins.has(centralSettings_1.centralSettings.centralOneRepository)) {
                legacyApplications.push(...this.getUninstallApplications(centralSettings_1.centralSettings.centralOneRepository, true));
            }
            productsToUninstall.unshift(...legacyApplications);
        }
        let pluginRepositoryKeys = productsToUninstall
            .filter(product => product.hasGuid(common_2.UNINSTALL_GUIDS.plugins))
            .map(product => product.repositoryKey);
        await session_1.session.uninstall(productsToUninstall, types_10.eUninstallOrigin.settings, pluginRepositoryKeys);
        this.setState({
            ...Settings.getDefaultState(),
            repairAvailable: session_1.session.currentlyLoggedIn && session_1.session.getProductCollection().some(p => p.isInstalled && !p.isSampleLibrary),
            wavesCacheSize: this.state.wavesCacheSize
        });
    }
    async onRepairClick(_) {
        if (!session_1.session.currentlyLoggedIn) {
            if (!await session_1.session.login()) {
                return;
            }
        }
        if (osService_1.osService.metadata.isAIO && this.props.outdatedVersion) {
            await dialogService_1.dialogService.showOKDialog(translation_1.translation.SETTINGS__REPAIR_CONFIRMATION__TITLE, translation_1.translation.SETTINGS__REPAIR_UNAVAILABLE__MESSAGE, true);
            return;
        }
        let dialogResult = await dialogService_1.dialogService.showDialog({
            title: "", customContentClass: repairConfirmation_1.default,
            closeable: true,
            className: "repairConfirmation"
        });
        if (dialogResult.resultType !== types_1.eDialogResult.ok) {
            return;
        }
        let productsToRepair = [];
        for (let version of [...centralSettings_1.centralSettings.onlineProducts.map(o => o.repositoryKey)]) {
            let repairProducts = new product_1.Product(translation_1.translation.SETTINGS__REPAIR_TITLE, version);
            repairProducts.addGuids([common_2.RepairProduct.guids], true);
            repairProducts.serverVersion.licenseVersion = new types_5.Version(version, 0, 0, 0);
            repairProducts.serverVersion.versionID = DEFAULT_VERSION_ID;
            productsToRepair.push(repairProducts);
        }
        await session_1.session.repair(types_6.eCentralProcessSource.repair, productsToRepair);
    }
    async onVersionOrganizerClick(_) {
        let dialogResult = await dialogService_1.dialogService.showDialog({
            title: "", customContentClass: coexistenceConfirmation_1.default,
            closeable: true,
            className: "coexistenceConfirmation"
        });
        if (dialogResult.resultType !== types_1.eDialogResult.ok) {
            return;
        }
        await session_1.session.runVersionOrganizer();
    }
    async onPermissionFixerClick(_) {
        await session_1.session.runPermissionFixer();
    }
    async onInstallNksForAllPluginsClick(_) {
        await this.installNksForAllPlugins();
    }
    async onCleanupClick(_) {
        let dialogResult = await dialogService_1.dialogService.showDialog({
            title: "", customContentClass: completeCleanupConfirmation_1.default,
            closeable: true,
            className: "completeCleanupConfirmation"
        });
        if (dialogResult.resultType !== types_1.eDialogResult.ok) {
            return;
        }
        await session_1.session.runCompleteCleanup();
    }
    async onInstrumentDataFolderClick(_) {
        await this.openFolderDialog(userSettings_1.userSettings.installation.instrumentsDataFolder, wavesData_1.wavesData.sampleLibrariesSuffix, (path) => {
            return { installation: { ...userSettings_1.userSettings.installation, instrumentsDataFolder: path } };
        });
    }
    async onDynamicDataFolderClick(_) {
        await this.openFolderDialog(userSettings_1.userSettings.advancedMode.dynamicDataFolder, "", (path) => {
            return { advancedMode: { ...userSettings_1.userSettings.advancedMode, dynamicDataFolder: path } };
        });
    }
    static async getDialogOrigin(path) {
        if (!path) {
            return osService_1.osService.desktopPath;
        }
        if (await osService_1.osService.exists(path)) {
            return path;
        }
        if (!await osService_1.osService.isRootMounted(path)) {
            logger_1.logger.info("Settings:: drive is not connected", path);
            await dialogService_1.dialogService.showOKDialog(translation_1.translation.SETTINGS__FOLDER_DRIVE_UNAVAILABLE__TITLE, (0, utils_1.stringFormat)(translation_1.translation.SETTINGS__FOLDER_DRIVE_UNAVAILABLE__MESSAGE, path), true);
            return osService_1.osService.desktopPath;
        }
        return await Settings.confirmAndMakePath(path) ? path : osService_1.osService.desktopPath;
    }
    static async confirmAndMakePath(path) {
        let dialogResult = await dialogService_1.dialogService.showDialog({
            title: translation_1.translation.SETTINGS__CREATE_FOLDER_CONFIRMATION__TITLE,
            message: (0, utils_1.stringFormat)(translation_1.translation.SETTINGS__CREATE_FOLDER_CONFIRMATION__MESSAGE, path),
            actions: [
                new actions_1.DialogActionButton("create", types_1.eDialogResult.ok, translation_1.translation.SETTINGS__CREATE_FOLDER_CONFIRMATION__CREATE),
                new actions_1.DialogActionButton("cancel", types_1.eDialogResult.cancel, translation_1.translation.GENERIC__DIALOG__CANCEL_TITLE)
            ],
            closeable: true,
            className: "generic ok"
        });
        if (dialogResult.resultType !== types_1.eDialogResult.ok) {
            return false;
        }
        logger_1.logger.info("Settings:: creating", path);
        if (await osService_1.osService.makePath(path)) {
            return true;
        }
        logger_1.logger.error("Settings:: has failed to create path", path);
        return false;
    }
    async marketingBannersChanged() {
        let settingsMarketingLinkLarge = personalizedBannerService_1.personalizedBannerService.getSettingsMarketingLinkLarge();
        this.setState({
            settingsMarketingLinkLarge: settingsMarketingLinkLarge ?? this.state.settingsMarketingLinkLarge
        });
    }
    async onClearCache(_) {
        let dialogResult = await dialogService_1.dialogService.showDialog({
            title: "", customContentClass: clearCacheConfirmation_1.default,
            closeable: true,
            className: "clearCacheConfirmation"
        });
        let relaunch = dialogResult.resultObject?.afterCleanup === types_1.eAfterCacheCleanup.restartCentral;
        if (dialogResult.resultType !== types_1.eDialogResult.ok) {
            return;
        }
        await session_1.session.cleanup(relaunch);
    }
    async openFolderDialog(path, suffix, getSettings) {
        let selectedPath = await dialogService_1.dialogService.selectFolder({ origin: await Settings.getDialogOrigin(path) });
        if (!selectedPath) {
            return;
        }
        if (!selectedPath.endsWith(suffix)) {
            selectedPath = osService_1.osService.concatPath(selectedPath, suffix);
        }
        if (path === selectedPath) {
            return;
        }
        if (!await osService_1.osService.isPathWritable(selectedPath) &&
            !await osService_1.osService.makePath(selectedPath) &&
            !osService_1.osService.makeWritable(selectedPath)) {
            return;
        }
        await this.saveUserSettingsAndRefresh(getSettings(selectedPath));
    }
    async onDefaultLicenseDeviceChanged(deviceID) {
        let installation = { ...userSettings_1.userSettings.installation, licenseDevice: deviceID };
        await this.saveUserSettingsAndRefresh({ installation });
    }
    getProductsToUninstall() {
        let result = [];
        if (!osService_1.osService.metadata.isAIO || userSettings_1.userSettings.advancedMode.allowAioRequiredProductsInstallation) {
            result.push(...this.addCentralOnePlugins());
        }
        result.push(...this.getUninstallPlugins());
        if (!osService_1.osService.metadata.isAIO || userSettings_1.userSettings.advancedMode.allowAioRequiredProductsInstallation) {
            result.push(...this.getUninstallApplications(centralSettings_1.centralSettings.onlineProducts.at(-1).repositoryKey, false));
        }
        return result;
    }
    getUninstallApplications(majorVersion, isLegacy) {
        if (this.knownInstalledApps || !session_1.session.currentlyLoggedIn) {
            let allApplications = new product_1.Product(translation_1.translation.SETTINGS__APPLICATIONS_AND_SG_IO_DRIVERS_TITLE, majorVersion);
            allApplications.addGuids([common_2.UNINSTALL_GUIDS.applications]);
            allApplications.serverVersion.licenseVersion = new types_5.Version(majorVersion, 0, 0, 0);
            allApplications.serverVersion.versionID = DEFAULT_VERSION_ID;
            allApplications.isLegacy = isLegacy;
            return [allApplications];
        }
        else {
            return [];
        }
    }
    getUninstallPlugins() {
        let treatLatestAsLegacy = Settings.treatV10ProductsAsLegacy();
        let repositories = new Set([...centralSettings_1.centralSettings.legacyProducts.map(lv => lv.repositoryKey),
            ...centralSettings_1.centralSettings.onlineProducts.map(r => r.repositoryKey)]);
        if (repositories.has(centralSettings_1.centralSettings.centralOneRepository)) {
            repositories.delete(centralSettings_1.centralSettings.centralOneRepository);
        }
        return [...repositories.values()].sort((a, b) => a - b)
            .filter(repositoryKey => !session_1.session.currentlyLoggedIn || this.knownInstalledPlugins.has(repositoryKey))
            .map(repositoryKey => {
            let plugins = new product_1.Product(`V${repositoryKey} ${translation_1.translation.SETTINGS__PLUGINS_TITLE}`, repositoryKey);
            plugins.addGuids([common_2.UNINSTALL_GUIDS.plugins]);
            plugins.serverVersion.licenseVersion = new types_5.Version(repositoryKey, 0, 0, 0);
            plugins.isLegacy = repositoryKey === centralSettings_1.centralSettings.mixedMajorVersion && treatLatestAsLegacy;
            plugins.serverVersion.versionID = DEFAULT_VERSION_ID;
            return plugins;
        });
    }
    addCentralOnePlugins() {
        if (this.knownInstalledPlugins.has(centralSettings_1.centralSettings.centralOneRepository)) {
            let allPluginsLegacy = new product_1.Product(`V${centralSettings_1.centralSettings.centralOneRepository} ${translation_1.translation.SETTINGS__PLUGINS_TITLE}`, centralSettings_1.centralSettings.centralOneRepository);
            allPluginsLegacy.addGuids([common_2.UNINSTALL_GUIDS.plugins]);
            allPluginsLegacy.serverVersion.licenseVersion = new types_5.Version(centralSettings_1.centralSettings.centralOneRepository, 0, 0, 0);
            allPluginsLegacy.serverVersion.versionID = DEFAULT_LEGACY_VERSION_ID;
            allPluginsLegacy.isLegacy = true;
            return [allPluginsLegacy];
        }
        return [];
    }
    async onSessionDataChanged(products) {
        let productsWithMetaData = new onlineSubscriptionReadyProductsCollection_1.OnlineSubscriptionReadyProductsCollection(false);
        productsWithMetaData.update(products);
        let installedProducts = productsWithMetaData.getInstalled().filter(p => !p.isSampleLibrary);
        let hasInstalledProductsChanged = this.refreshInstalledProducts(installedProducts);
        let repairAvailable = session_1.session.currentlyLoggedIn && installedProducts.length > 0;
        let cacheSize = await this.getWavesCacheSize();
        if (!hasInstalledProductsChanged && repairAvailable === this.state.repairAvailable && cacheSize === this.state.wavesCacheSize) {
            return;
        }
        this.sessionDataChangedListenerID && this.setState({
            ...this.state, repairAvailable: repairAvailable, wavesCacheSize: cacheSize
        });
    }
    onSubmit(_) {
        return false;
    }
    async onZipLogsClick(_) {
        await session_1.session.compressDumpFolder(this.state.includeSysInfo);
    }
    async onResetPermissionsClick(_) {
        await cleanup_1.cleanup.resetPermissions();
    }
    async onDiagnosisClick(_) {
        await session_1.session.runDiagnosisReport();
    }
    async installNksForAllPlugins() {
        if (!session_1.session.currentlyLoggedIn && !await session_1.session.login()) {
            return;
        }
        let nksProduct = this.getNksMappingsProduct();
        if (!nksProduct) {
            logger_1.logger.warn(`${this.constructor.name}::installNksForAllPlugins was called but no product matched for NKS`);
            return;
        }
        if (!await (0, uiHelpers_1.validateOSWithDialog)([nksProduct])) {
            logger_1.logger.warn(`${this.constructor.name}::installNksForAllPlugins incompatible OS`);
            return;
        }
        await session_1.session.install({
            processSource: types_6.eCentralProcessSource.installNks,
            products: [nksProduct],
            licenses: [],
            shouldActivateLicenses: false,
            source: common_1.CLOUD_DEVICE,
            target: session_1.session.mainDevice,
            instrumentDataFolder: userSettings_1.userSettings.installation.instrumentsDataFolder
        });
    }
    getNksMappingsProduct() {
        if (centralSettings_1.centralSettings.nksMappingsVersionID <= 0) {
            return undefined;
        }
        const guids = productGuidsStore_1.productGuidsStore.getGuidsByVersionID(centralSettings_1.centralSettings.nksMappingsVersionID);
        let nksMappingsProduct = new product_1.Product(translation_1.translation.SETTINGS__INSTALL_NKS__TITLE, centralSettings_1.centralSettings.maxReleasedVersion);
        nksMappingsProduct.addGuids(guids, true);
        nksMappingsProduct.availability = types_3.eAvailability.auxiliary;
        nksMappingsProduct.serverVersion.licenseVersion = new types_5.Version(centralSettings_1.centralSettings.maxReleasedVersion, 0, 0, 0);
        nksMappingsProduct.serverVersion.versionID = centralSettings_1.centralSettings.nksMappingsVersionID;
        return nksMappingsProduct;
    }
    async onOptInChange(optInApproved) {
        let agreementStatus = optInApproved ? types_9.eConsentType.optInApproved : types_9.eConsentType.fullOptOut;
        if (agreementStatus === types_9.eConsentType.fullOptOut) {
            let showStoppersValidator = new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog();
            let validationResult = await showStoppersValidator.validate();
            if (validationResult.status !== types_6.eValidationStatus.success) {
                return;
            }
        }
        await session_1.session.updateUserDetails({ consentType: agreementStatus });
    }
    async onChangeAssistanceMode(remoteAssistance) {
        if (remoteAssistance) {
            let dialogResult = await dialogService_1.dialogService.showDialog({
                title: "",
                customContentClass: assistanceModeConfirmation_1.default,
                closeable: true,
                className: "assistanceModeConfirmation",
            });
            if (dialogResult.resultType !== types_1.eDialogResult.ok) {
                return;
            }
        }
        await this.changeAdvancedSettingsKey("remoteAssistance", remoteAssistance);
        await osService_1.osService.closeApp(true);
    }
    onIncludeSysInfoClick() {
        this.setState({ ...this.state, includeSysInfo: !this.state.includeSysInfo });
    }
    refreshInstalledProducts(installedProducts) {
        let result = true;
        let previouslyKnownInstalledProducts = [...this.knownInstalledPlugins.values()].sort();
        let previouslyInstalledApplications = this.knownInstalledApps;
        this.knownInstalledPlugins.clear();
        this.knownInstalledApps = false;
        this.illugenInstalled = false;
        for (let l of centralSettings_1.centralSettings.legacyProducts) {
            if (Settings.hasLegacyProducts(l.repositoryKey)) {
                this.knownInstalledPlugins.add(l.repositoryKey);
            }
        }
        for (let p of installedProducts) {
            if (!this.illugenInstalled && p.serverVersion.versionID === centralSettings_1.centralSettings.illugenVersionID) {
                this.illugenInstalled = true;
            }
            if (p.isApplication) {
                this.knownInstalledApps = true;
            }
            else if (p.availability !== types_3.eAvailability.internal) {
                this.knownInstalledPlugins.add(p.repositoryKey);
            }
        }
        if (this.knownInstalledApps === previouslyInstalledApplications &&
            this.knownInstalledPlugins.size === previouslyKnownInstalledProducts.length &&
            previouslyKnownInstalledProducts.some(repositoryKey => !this.knownInstalledPlugins.has(repositoryKey))) {
            result = false;
        }
        return result;
    }
    async onStyleOverrideChange(v) {
        await this.changeAdvancedSettingsKey("useStyleOverrides", v);
        themeService_1.themeService.setStyleOverrides(v);
    }
    async onBICollectionChange(v) {
        await this.changeAdvancedSettingsKey("disableBIInformationCollection", v);
    }
    async getWavesCacheSize() {
        let result = this.state.wavesCacheSize;
        try {
            let size = await osService_1.osService.getSizeGB(osService_1.osService.wavesUserCachePath);
            for (let folder of cleanup_1.cleanup.getPreservedCacheFolders()) {
                size -= await osService_1.osService.getSizeGB(osService_1.osService.concatPath(osService_1.osService.wavesUserCachePath, folder));
            }
            result = Math.max(size, 0);
        }
        catch (e) {
            let parsedError = types_4.CentralError.parse(e);
            logger_1.logger.warn(`${this.constructor.name}::getWavesCacheSize failed`, parsedError.message);
        }
        return result;
    }
}
exports.Settings = Settings;
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onUninstallClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onRepairClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onVersionOrganizerClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onPermissionFixerClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onInstallNksForAllPluginsClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onCleanupClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onInstrumentDataFolderClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onDynamicDataFolderClick", null);
__decorate([
    decorators_1.bind
], Settings.prototype, "marketingBannersChanged", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onClearCache", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onSubmit", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onZipLogsClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onResetPermissionsClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Settings.prototype, "onDiagnosisClick", null);
__decorate([
    (0, decorators_1.logElapsedTime)("settings::refreshInstalledProducts")
], Settings.prototype, "refreshInstalledProducts", null);
