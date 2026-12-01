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
exports.RendererInitialization = void 0;
const React = __importStar(require("react"));
const client_1 = require("react-dom/client");
const lodash_1 = require("lodash");
const types_1 = require("../types");
const shellWle_1 = require("../../wle/behaviours/shellWle");
const sessionGetProducts_1 = require("../../../session/behaviours/products/sessionGetProducts");
const session_1 = require("../../../session/session");
const fetchBehaviour_1 = require("../../network/behaviours/fetchBehaviour");
const centralGetLicenseFiles_1 = require("../../../session/behaviours/products/remote/centralGetLicenseFiles");
const electronRendererUpdate_1 = require("../../autoupdate/behaviours/electronRendererUpdate");
const userSettings_1 = require("../../configuration/user/userSettings");
const appInformationService_1 = require("../../appInformation/appInformationService");
const wleDevices_1 = require("../../devices/behaviours/wleDevices");
const wleService_1 = require("../../wle/wleService");
const electronRendererInstallWle_1 = require("../../wle/behaviours/helpers/electronRendererInstallWle");
const wleGetLicensedProducts_1 = require("../../../session/behaviours/products/local/wleGetLicensedProducts");
const centralServiceLicense_1 = require("../../licenses/behaviours/centralServiceLicense");
const instlReportVersionGetProducts_1 = require("../../../session/behaviours/products/local/instlReportVersionGetProducts");
const shellInstl_1 = require("../../instl/behaviours/shell/shellInstl");
const autoupdate_1 = require("../../autoupdate/autoupdate");
const nodeOSService_1 = require("../../os/behaviours/nodeOSService");
const osService_1 = require("../../os/osService");
const connection_1 = require("../../network/connection");
const InstlWrapper_1 = require("../../instl/InstlWrapper");
const centralGetInstallableProducts_1 = require("../../../session/behaviours/products/remote/centralGetInstallableProducts");
const nodeOfflineInstaller_1 = require("../../offlineInstaller/behaviours/nodeOfflineInstaller");
const logger_1 = require("../../log/logger");
const offlineInstallerService_1 = require("../../offlineInstaller/offlineInstallerService");
const electronRendererDevToolsLogger_1 = require("../../log/behaviours/electronRendererDevToolsLogger");
const electronRendererFileLogger_1 = require("../../log/behaviours/electronRendererFileLogger");
const rendererNetworkStatus_1 = require("../../network/behaviours/rendererNetworkStatus");
const dialogService_1 = require("../../dialog/dialogService");
const electronRendererSelectFolder_1 = require("../../dialog/behaviours/electronRendererSelectFolder");
const compressor_1 = require("../../compression/compressor");
const nodeZip_1 = require("../../compression/behaviours/nodeZip");
const fetchDownload_1 = require("../../network/behaviours/fetchDownload");
const translation_1 = require("../../translation/translation");
const en_us_1 = require("../../translation/translations/en_us");
const devicesService_1 = require("../../devices/devicesService");
const statistics_1 = require("../../statistics/statistics");
const centralServiceStatistics_1 = require("../../statistics/behaviours/centralServiceStatistics");
const types_2 = require("../../types");
const licenseService_1 = require("../../licenses/licenseService");
const appProgressReporter_1 = require("../../progress/appProgressReporter");
const electronRendererAppProgressReporter_1 = require("../../progress/behaviours/electronRendererAppProgressReporter");
const externalDevices_1 = require("../../externalDevices/externalDevices");
const processList_1 = require("../../processesList/processList");
const productGuidsStore_1 = require("../../../products/stores/productGuidsStore");
const uninstalledProductsStore_1 = require("../../../products/stores/uninstalledProductsStore");
const disk_1 = require("../../disk/disk");
const bundleContentStore_1 = require("../../../products/stores/bundleContentStore");
const centralGetUserDetails_1 = require("../../../session/behaviours/userDetails/centralGetUserDetails");
const fileAssociation_1 = require("../../fileAssociation/fileAssociation");
const electronRendererFileAssociation_1 = require("../../fileAssociation/behaviours/electronRendererFileAssociation");
const openExternal_1 = require("../../externalProcess/openExternal");
const nodeDnsResolver_1 = require("../../network/behaviours/nodeDnsResolver");
const cleanup_1 = require("../../cleanup/cleanup");
const nodeClearWavesCache_1 = require("../../cleanup/behaviours/nodeClearWavesCache");
const splash_1 = require("../../splash/splash");
const electronRendererSplashScreen_1 = require("../../splash/behaviours/electronRendererSplashScreen");
const types_3 = require("../../../areas/main/types");
const types_4 = require("./types");
const application_1 = require("../../../areas/main/application");
const electronRendererSplashProgress_1 = require("../../splash/behaviours/electronRendererSplashProgress");
const failover_1 = require("../../failover/failover");
const electronRendererFailover_1 = require("../../failover/behaviours/electronRendererFailover");
const electronRendererExternalDevice_1 = require("../../externalDevices/behaviours/electronRendererExternalDevice");
const common_1 = require("../../failover/behaviours/common");
const nodeYamlToString_1 = require("../../yaml/behaviours/nodeYamlToString");
const yaml_1 = require("../../yaml/yaml");
const utils_1 = require("../../utils");
const wavesData_1 = require("../../configuration/waves/wavesData");
const types_5 = require("../../network/types");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const electronCentralRemoteConfiguration_1 = require("../../configuration/remote/behaviours/electronCentralRemoteConfiguration");
const common_2 = require("../../../areas/main/common");
const electronRendererConsoleBridge_1 = require("../../log/behaviours/electronRendererConsoleBridge");
const common_3 = require("../../os/behaviours/common");
const electronRendererAppVersion_1 = require("../../appInformation/behaviours/electronRendererAppVersion");
const electronRendererAppPaths_1 = require("../../os/behaviours/helpers/electronRendererAppPaths");
const electronRendererQuitRelaunch_1 = require("../../os/behaviours/helpers/electronRendererQuitRelaunch");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const electronRendererExecuteProcess_1 = require("../../externalProcess/behaviours/electronRendererExecuteProcess");
const electronRendererLiveProcess_1 = require("../../externalProcess/behaviours/electronRendererLiveProcess");
const common_4 = require("../../version/common");
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
const common_5 = require("./common");
const rendererProcessCommon_1 = require("./rendererProcessCommon");
const electronRendererUserSettings_1 = require("../../configuration/user/behaviours/electronRendererUserSettings");
const electronRendererSystemMetadata_1 = require("../../os/behaviours/helpers/electronRendererSystemMetadata");
const shutdown_1 = require("../../shutdown/shutdown");
const electronRendererAppShutdown_1 = require("../../shutdown/behaviours/electronRendererAppShutdown");
const electronRendererLocalStorage_1 = require("../../persistence/behaviours/electronRendererLocalStorage");
const electronRendererEncryptedStorage_1 = require("../../persistence/behaviours/electronRendererEncryptedStorage");
const themeService_1 = require("../../theme/themeService");
const electronRendererTheme_1 = require("../../theme/behaviours/electronRendererTheme");
const hotKeysService_1 = require("../../hotKeys/hotKeysService");
const electronRendererHotKeys_1 = require("../../hotKeys/behaviours/electronRendererHotKeys");
const outdatedVersionDialog_1 = require("../../../areas/dialogs/outdatedVersionDialog");
const electronRendererCreateSysInfo_1 = require("../../os/behaviours/helpers/electronRendererCreateSysInfo");
const elevatedProcess_1 = require("../../externalProcess/elevatedProcess");
const smJobblessProccess_1 = require("../../externalProcess/behaviours/smJobblessProccess");
const adminProcess_1 = require("../../externalProcess/behaviours/adminProcess");
const electronRendererGetSize_1 = require("../../os/behaviours/helpers/electronRendererGetSize");
const electronRendererShellVersion_1 = require("../../os/behaviours/helpers/electronRendererShellVersion");
const centralSettings_1 = require("../../configuration/central/centralSettings");
const externalLogin_1 = require("../../../session/behaviours/login/externalLogin");
const externalLogin_2 = require("../../../areas/dialogs/externalLogin");
const electronRendererAppFocus_1 = require("../../os/behaviours/helpers/electronRendererAppFocus");
const protocolURL_1 = require("../../protocolURI/protocolURL");
const electronRendererProtocolURI_1 = require("../../protocolURI/behaviours/electronRendererProtocolURI");
const cryptoService_1 = require("../../crypto/cryptoService");
const nodeCrypto_1 = require("../../crypto/behaviours/nodeCrypto");
const icon_1 = require("../../icon/icon");
const electronRendererSaveAs_1 = require("../../dialog/behaviours/electronRendererSaveAs");
const macAddressHandler_1 = require("../../devices/behaviours/macAddressHandler");
const awsDeviceHandler_1 = require("../../devices/behaviours/awsDeviceHandler");
const types_6 = require("../../calendar/types");
const addToAppleCalendarBehaviour_1 = require("../../calendar/behaviours/addToAppleCalendarBehaviour");
const addToGoogleCalendarBehaviour_1 = require("../../calendar/behaviours/addToGoogleCalendarBehaviour");
const addToMicrosoftCalendarBehaviour_1 = require("../../calendar/behaviours/addToMicrosoftCalendarBehaviour");
const addToYahooCalendarBehaviour_1 = require("../../calendar/behaviours/addToYahooCalendarBehaviour");
const openICalFileBehaviour_1 = require("../../calendar/behaviours/openICalFileBehaviour");
const calendarService_1 = require("../../calendar/calendarService");
const diagnostics_1 = require("../../diagnosis/diagnostics");
const subscriptionSetup_1 = require("../../../areas/dialogs/subscriptionSetup");
const diagnosisSplashBehaviour_1 = require("../../diagnosis/behaviours/diagnosisSplashBehaviour");
const types_7 = require("../../dialog/types");
const common_6 = require("../../../areas/shared/common");
const actions_1 = require("../../dialog/actions");
const productIcon_1 = require("../../productIcon/productIcon");
const rendererProductIcon_1 = require("../../productIcon/behaviours/rendererProductIcon");
const electronRendererStyleOverridesBehaviour_1 = require("../../theme/behaviours/electronRendererStyleOverridesBehaviour");
const localScanGetProducts_1 = require("../../../session/behaviours/products/local/localScanGetProducts");
const tour_1 = require("../../../areas/tour/tour");
const electronRendererTourService_1 = require("../../../areas/tour/behaviours/electronRendererTourService");
const copyInstallationLink_1 = require("../../../areas/dialogs/copyInstallationLink");
const types_8 = require("../../configuration/central/types");
const consent_1 = require("../../../areas/dialogs/consent");
const electronRendererOpenWithExternalProcess_1 = require("../../externalProcess/behaviours/electronRendererOpenWithExternalProcess");
const instlYaml_1 = require("../../instl/behaviours/shell/yaml/instlYaml");
const gcpDeviceHandler_1 = require("../../devices/behaviours/gcpDeviceHandler");
const atbPromotion_1 = require("../../../areas/dialogs/atbPromotion");
const analyticsService_1 = require("../../analytics/analyticsService");
const gaMeasurementProtocol_1 = require("../../analytics/behaviours/gaMeasurementProtocol");
const onlineMarketingService_1 = require("../../marketing/behaviours/onlineMarketingService");
const marketingService_1 = require("../../marketing/marketingService");
const brazeMarketing_1 = require("../../analytics/behaviours/brazeMarketing");
const relatedProductsStore_1 = require("../../../products/stores/relatedProductsStore");
const onlineNotificationService_1 = require("../../notifications/behaviours/onlineNotificationService");
const notificationService_1 = require("../../notifications/notificationService");
const lv1Promotion_1 = require("../../../areas/dialogs/lv1Promotion");
const personalizedBannerService_1 = require("../../marketing/personalizedBannerService");
const electronRendererStorage_1 = require("../../persistence/behaviours/electronRendererStorage");
const nodeInstallAbortLogTelemetry_1 = require("../../statistics/behaviours/nodeInstallAbortLogTelemetry");
const invalidExternalCommand_1 = __importDefault(require("../../../areas/dialogs/invalidExternalCommand"));
const unsupportedOS_1 = __importDefault(require("../../../areas/dialogs/unsupportedOS"));
const updateList_1 = __importDefault(require("../../../areas/dialogs/updateList"));
const rosettaNotInstalled_1 = __importDefault(require("../../../areas/dialogs/rosettaNotInstalled"));
const paymentIssue_1 = __importDefault(require("../../../areas/dialogs/paymentIssue"));
let LinkHelper;
let NodeDisk;
let ResolvePathToDevice;
let DriveFromPath;
let setIconBehaviour;
let deviceHandlers;
let processListBehaviour;
if (process.platform === common_3.NODE_MAC_PROCESS_PLATFORM) {
    LinkHelper = new (require("../../../session/behaviours/products/local/macGetLinkTarget").MacLinkHelper)();
    NodeDisk = new (require("../../disk/behaviours/macNodeDisk").MacNodeDisk)();
    ResolvePathToDevice = new (require("../../devices/behaviours/macResolvePathToDevice").MacResolvePathToDevice)();
    DriveFromPath = new (require("../../disk/behaviours/macExtractDriveFromPath").MacExtractDriveFromPath)();
    setIconBehaviour = new (require("../../icon/behaviours/macNodeSetIcon").MacNodeSetIcon)();
    deviceHandlers = [];
    processListBehaviour = new (require("../../processesList/behaviours/nodeMacProcessList").NodeMacProcessList)();
}
else {
    LinkHelper = new (require("../../../session/behaviours/products/local/winElectronGetLinkTarget").WinLinkHelper)();
    NodeDisk = new (require("../../disk/behaviours/winNodeDisk").WinNodeDisk)();
    ResolvePathToDevice = new (require("../../devices/behaviours/windowsResolvePathToDevice").WindowsResolvePathToDevice)();
    DriveFromPath = new (require("../../disk/behaviours/winExtractDriveFromPath").WinExtractDriveFromPath)();
    setIconBehaviour = new (require("../../icon/behaviours/winNodeSetIcon").WinNodeSetIcon)();
    deviceHandlers = [new awsDeviceHandler_1.AwsDeviceHandler(), new gcpDeviceHandler_1.GcpDeviceHandler(), new macAddressHandler_1.MacAddressHandler()];
    processListBehaviour = new (require("../../processesList/behaviours/nodeWindowsProcessListBehaviour").NodeWindowsProcessListBehaviour)();
}
class RendererInitialization {
    constructor() {
        this.stoppableBehaviours = [];
        this.appRootElement = document.querySelector("application-root");
    }
    async init() {
        let result = {
            status: types_1.eInitializationValidationResult.failedGeneric,
            eulaRequired: false,
            updateRequired: false,
            defaultViewType: types_3.eMainViewType.subscription,
            selectedProductNames: []
        };
        logger_1.logger.addBehaviour(new electronRendererDevToolsLogger_1.ElectronRendererDevToolsLogger());
        translation_1.translation.addLanguages(en_us_1.en_us);
        try {
            logger_1.logger.critical("RendererInitialization::init start");
            let rendererID = await (new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_5.GET_WINDOW_ID)).send();
            shellProcess_1.shellProcess.init(new electronRendererExecuteProcess_1.ElectronRendererExecuteProcess(), new electronRendererLiveProcess_1.ElectronRendererLiveProcess(rendererID));
            osService_1.osService.init(new nodeOSService_1.NodeOSService(await electronRendererAppPaths_1.ElectronRendererAppPaths.create(), new electronRendererQuitRelaunch_1.ElectronRendererQuitRelaunch(), await electronRendererSystemMetadata_1.ElectronRendererSystemMetadata.create(), new electronRendererCreateSysInfo_1.ElectronRendererCreateSysInfo(), new electronRendererGetSize_1.ElectronRendererGetSize(), new electronRendererShellVersion_1.ElectronRendererShellVersion(), new electronRendererAppFocus_1.ElectronRendererAppFocus()));
            cryptoService_1.cryptoService.init(new nodeCrypto_1.NodeCrypto());
            elevatedProcess_1.elevatedProcess.init((0, utils_1.canRunHelperTool)() ? new smJobblessProccess_1.SmJobBlessProcess() : new adminProcess_1.AdminProcess());
            failover_1.failover.init(new electronRendererFailover_1.ElectronRendererFailover(rendererID, common_1.IS_RENDERER_ALIVE_REQUEST, common_1.IS_RENDERER_ALIVE_RESPONSE));
            splash_1.splashService.init(new electronRendererSplashScreen_1.ElectronRendererSplashScreen(rendererID), new electronRendererSplashProgress_1.ElectronRendererSplashProgress(rendererID));
            splash_1.splashService.onShowSplash.notify(true);
            appInformationService_1.appInformationService.init(await electronRendererAppVersion_1.ElectronRendererAppVersion.create());
            let userSettingsBehaviour = new electronRendererUserSettings_1.ElectronRendererUserSettings(rendererID);
            await userSettingsBehaviour.init();
            userSettings_1.userSettings.init(userSettingsBehaviour);
            let styleOverrideBehaviour = new electronRendererStyleOverridesBehaviour_1.ElectronRendererStyleOverridesBehaviour();
            themeService_1.themeService.init(new electronRendererTheme_1.ElectronRendererTheme(rendererID), styleOverrideBehaviour);
            this.stoppableBehaviours.push(styleOverrideBehaviour);
            let localStoragePersistent = new electronRendererLocalStorage_1.ElectronRendererLocalStorage();
            productGuidsStore_1.productGuidsStore.init(localStoragePersistent);
            relatedProductsStore_1.relatedProductStore.init(localStoragePersistent);
            bundleContentStore_1.bundleContentStore.init(localStoragePersistent);
            uninstalledProductsStore_1.uninstalledProductsStore.init(localStoragePersistent);
            centralRemoteConfiguration_1.centralRemoteConfiguration.init(new electronCentralRemoteConfiguration_1.ElectronCentralRemoteConfiguration(), localStoragePersistent);
            logger_1.logger.minLogCategory = userSettings_1.userSettings.log.minLogCategory;
            logger_1.logger.addBehaviour(new electronRendererFileLogger_1.ElectronRendererFileLogger(rendererID));
            logger_1.logger.addBehaviour(new electronRendererConsoleBridge_1.ElectronRendererConsoleBridge(rendererID));
            userSettings_1.userSettings.onChange.subscribe(settings => logger_1.logger.minLogCategory = settings.log.minLogCategory);
            autoupdate_1.autoUpdate.init(new electronRendererUpdate_1.ElectronRendererUpdate(rendererID));
            disk_1.disk.init(NodeDisk, DriveFromPath);
            externalDevices_1.externalDevices.init(new electronRendererExternalDevice_1.ElectronRendererExternalDevice(rendererID));
            processList_1.processList.init(processListBehaviour);
            let rendererNetworkStatus = new rendererNetworkStatus_1.RendererNetworkStatus();
            let fetchBehaviour = new fetchBehaviour_1.FetchBehaviour();
            let fetchDownload = new fetchDownload_1.FetchDownload();
            connection_1.connection.init(fetchBehaviour, rendererNetworkStatus, fetchDownload, new nodeDnsResolver_1.NodeDnsResolver());
            this.stoppableBehaviours.push(rendererNetworkStatus, fetchBehaviour, fetchDownload);
            dialogService_1.dialogService.init(new electronRendererSelectFolder_1.ElectronRendererSelectFolder(), new electronRendererSaveAs_1.ElectronRendererSaveAs());
            translation_1.translation.activateTranslation(userSettings_1.userSettings.userInterface.interfaceLanguage);
            (0, common_5.setRootElementClasses)();
            await appInformationService_1.appInformationService.setTitle(RendererInitialization.getAppTitle());
            compressor_1.compressor.init(new nodeZip_1.NodeZip(), new nodeZip_1.ZipParser());
            let getUserDetailsBehaviour = new centralGetUserDetails_1.CentralGetUserDetails();
            openExternal_1.openExternal.init(new electronRendererOpenWithExternalProcess_1.ElectronRendererOpenWithExternalProcess());
            analyticsService_1.analyticsService.init(gaMeasurementProtocol_1.gaMeasurementProtocol, brazeMarketing_1.brazeMarketing);
            if (osService_1.osService.metadata.isAIO) {
                common_2.MAIN_VIEWS.subscription.visible = false;
                common_2.MAIN_VIEWS.studioVerse.visible = false;
                common_2.MAIN_VIEWS.whatsNew.visible = false;
                (0, common_2.setDefaultViewAfterLogin)(types_3.eMainViewType.products);
            }
            try {
                let serverInfo = await centralRemoteConfiguration_1.centralRemoteConfiguration.refreshServerInfo();
                if (!centralRemoteConfiguration_1.centralRemoteConfiguration.isOnlineInstallationAvailable) {
                    common_2.MAIN_VIEWS.products.visible = false;
                    (0, common_2.setDefaultViewAfterLogin)(types_3.eMainViewType.licenses);
                }
                if (!!serverInfo.maxReleasedVersion) {
                    centralSettings_1.centralSettings.setMaxReleasedVersion(serverInfo.maxReleasedVersion);
                    if (serverInfo.maxReleasedVersion > wavesData_1.wavesData.productsPromoVersion) {
                        wavesData_1.wavesData.updateLinksToLatestMajorVersion(serverInfo.maxReleasedVersion);
                    }
                }
                if (serverInfo.studioVerseVersionID) {
                    centralSettings_1.centralSettings.setStudioVerseVersionID(serverInfo.studioVerseVersionID);
                }
                if (serverInfo.svMixUnlockVersionID) {
                    centralSettings_1.centralSettings.setSVMixUnlockVersionID(serverInfo.svMixUnlockVersionID);
                }
                if (serverInfo.illugenVersionID) {
                    centralSettings_1.centralSettings.setIllugenVersionID(serverInfo.illugenVersionID);
                }
                if (serverInfo.nksMappingsVersionID) {
                    centralSettings_1.centralSettings.setNksMappingsVersionID(serverInfo.nksMappingsVersionID);
                }
                if (osService_1.osService.metadata.isAIO && serverInfo.lv1ReleasedVersion) {
                    centralSettings_1.centralSettings.setLv1ReleasedVersion(serverInfo.lv1ReleasedVersion);
                    centralSettings_1.centralSettings.setLv1VersionID(serverInfo.lv1VersionID);
                }
                common_2.MAIN_VIEWS.illugen.visible = !osService_1.osService.metadata.isAIO && !osService_1.osService.metadata.isVenue;
                common_2.MAIN_VIEWS.onlineMastering.visible = !osService_1.osService.metadata.isAIO && !osService_1.osService.metadata.isVenue;
            }
            catch (e) {
                logger_1.logger.warn("RendererInitialization::init could not get server info", types_2.CentralError.parse(e).message);
            }
            try {
                centralSettings_1.centralSettings.overrideRepositoryInformation(userSettings_1.userSettings, []);
            }
            catch (e) {
                let parsedError = types_2.CentralError.parse(e);
                logger_1.logger.warn(`${this.constructor.name}::init failed to override repository information ${parsedError.message}`, parsedError.stack);
            }
            let isOnline = await connection_1.connection.getNetworkStatus() !== types_5.eOnlineStatus.noNetwork;
            logger_1.logger.info("RendererInitialization::init server", centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri, isOnline ? await connection_1.connection.resolve(centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri) : "No Network");
            productIcon_1.productIcon.init(new rendererProductIcon_1.RendererProductIcon());
            wleService_1.wleService.init(new shellWle_1.ShellWle(osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Modules"), electronRendererInstallWle_1.ElectronRendererInstallWle.create()));
            InstlWrapper_1.instlWrapper.init(new shellInstl_1.ShellInstl());
            await instlYaml_1.InstlYaml.init();
            await InstlWrapper_1.instlWrapper.getVersion();
            if ((0, common_5.isSwitchOn)(types_4.eCommandLineSwitch.customRepositories)) {
                logger_1.logger.info("RendererInitialization::init setting custom repositories");
                this.setCustomRepositories();
            }
            devicesService_1.devicesService.init(new wleDevices_1.WleDevices(), ResolvePathToDevice, deviceHandlers);
            let fileAssociationBehaviour = new electronRendererFileAssociation_1.ElectronRendererFileAssociation(rendererID);
            let protocolURIBehaviour = new electronRendererProtocolURI_1.ElectronRendererProtocolURI(rendererID);
            let autoupdateStartupPersistStorage = new electronRendererStorage_1.ElectronRendererStorage();
            fileAssociation_1.fileAssociation.init(fileAssociationBehaviour, autoupdateStartupPersistStorage);
            protocolURL_1.protocolURL.init(protocolURIBehaviour);
            this.stoppableBehaviours.push(fileAssociationBehaviour, protocolURIBehaviour);
            icon_1.icon.init(setIconBehaviour);
            offlineInstallerService_1.offlineInstallerService.init(new nodeOfflineInstaller_1.NodeOfflineInstaller(), autoupdateStartupPersistStorage);
            licenseService_1.licenseService.init(new centralServiceLicense_1.CentralServiceLicense());
            yaml_1.Yaml.init(new nodeYamlToString_1.NodeYamlToString());
            let offlineGetProductsBehaviours = [new wleGetLicensedProducts_1.WleGetLicensedProducts(), new localScanGetProducts_1.LocalScanGetProducts(LinkHelper)];
            let onlineGetProductsBehaviours = [];
            if (centralRemoteConfiguration_1.centralRemoteConfiguration.isOnlineInstallationAvailable) {
                onlineGetProductsBehaviours.push(new instlReportVersionGetProducts_1.InstlReportVersionGetProducts());
            }
            onlineGetProductsBehaviours.push(new centralGetLicenseFiles_1.CentralGetLicenseFiles(), new centralGetInstallableProducts_1.CentralGetInstallableProducts());
            let getProductsBehaviour = new sessionGetProducts_1.SessionGetProducts(offlineGetProductsBehaviours, onlineGetProductsBehaviours);
            let sessionDataPersistenceBehaviour = new electronRendererEncryptedStorage_1.ElectronRendererEncryptedStorage();
            let loginBehaviour = new externalLogin_1.ExternalLogin(getUserDetailsBehaviour);
            await session_1.session.init(sessionDataPersistenceBehaviour, loginBehaviour, getUserDetailsBehaviour, getProductsBehaviour);
            dialogService_1.dialogService.registerCustomComponents({
                [types_7.eCustomDialog.login]: {
                    customContentClass: externalLogin_2.ExternalLogin, className: "login jumbo external",
                    dialogTabIndex: common_6.TAB_INDEX_IGNORE,
                    loginBehaviour: loginBehaviour
                },
                [types_7.eCustomDialog.invalidExternalCommand]: {
                    customContentClass: invalidExternalCommand_1.default, className: "invalidExternalCommand",
                    actions: [new actions_1.DialogActionButton("ok", types_7.eDialogResult.ok, translation_1.translation.GENERIC__DIALOG__CLOSE_TITLE)]
                },
                [types_7.eCustomDialog.rosettaNotInstalled]: {
                    customContentClass: rosettaNotInstalled_1.default, className: "rosettaNotInstalled", closeable: true
                },
                [types_7.eCustomDialog.subscriptionSetup]: {
                    customContentClass: subscriptionSetup_1.SubscriptionSetup, className: "subscriptionSetup"
                },
                [types_7.eCustomDialog.outdatedCentralVersion]: {
                    customContentClass: outdatedVersionDialog_1.OutdatedVersionDialog, className: "outdatedVersionDialog"
                },
                [types_7.eCustomDialog.unsupportedOS]: {
                    customContentClass: unsupportedOS_1.default, className: "unsupportedOS", closeable: true
                },
                [types_7.eCustomDialog.consent]: {
                    customContentClass: consent_1.Consent, className: "consent", closeable: false
                },
                [types_7.eCustomDialog.updateList]: {
                    customContentClass: updateList_1.default, className: "updates generic", closeable: true,
                    title: translation_1.translation.UPDATES__WAVES_UPDATES__TITLE
                },
                [types_7.eCustomDialog.getLink]: {
                    customContentClass: copyInstallationLink_1.CopyInstallationLink, className: "copyToClipboard", closeable: true
                },
                [types_7.eCustomDialog.atbPromotion]: {
                    customContentClass: atbPromotion_1.AtbPromotion, className: "atbPromotion", closeable: false,
                    title: ""
                },
                [types_7.eCustomDialog.lv1Promotion]: {
                    customContentClass: lv1Promotion_1.Lv1Promotion, className: "lv1Promotion", closeable: false,
                    title: ""
                },
                [types_7.eCustomDialog.paymentIssue]: {
                    customContentClass: paymentIssue_1.default, className: "paymentIssue", closeable: true,
                    title: ""
                }
            });
            statistics_1.statistics.init(new centralServiceStatistics_1.CentralServiceStatistics(new nodeInstallAbortLogTelemetry_1.NodeInstallAbortLogTelemetry()));
            autoupdate_1.autoUpdate.init(new electronRendererUpdate_1.ElectronRendererUpdate(rendererID));
            cleanup_1.cleanup.init(new nodeClearWavesCache_1.NodeClearWavesCache());
            appProgressReporter_1.appProgressReporter.init(new electronRendererAppProgressReporter_1.ElectronRendererAppProgressReporter(rendererID));
            shutdown_1.shutdownService.init(new electronRendererAppShutdown_1.ElectronRendererAppShutdown());
            hotKeysService_1.hotKeysService.init(new electronRendererHotKeys_1.ElectronRendererHotKeys());
            calendarService_1.calendarService.init(new Map([
                [types_6.eCalendarApp.apple, new addToAppleCalendarBehaviour_1.AddToAppleCalendarBehaviour()],
                [types_6.eCalendarApp.google, new addToGoogleCalendarBehaviour_1.AddToGoogleCalendarBehaviour()],
                [types_6.eCalendarApp.microsoft365, new addToMicrosoftCalendarBehaviour_1.AddToMicrosoftCalendarBehaviour()],
                [types_6.eCalendarApp.yahoo, new addToYahooCalendarBehaviour_1.AddToYahooCalendarBehaviour()],
                [types_6.eCalendarApp.iCalFile, new openICalFileBehaviour_1.OpenICalFileBehaviour()]
            ]));
            const tourExternalPath = osService_1.osService.concatPath(osService_1.osService.appDataPath, "Waves Central", "Guided tours");
            const tourConfigPath = await osService_1.osService.exists(tourExternalPath) ? tourExternalPath :
                osService_1.osService.concatPath(osService_1.osService.appPath, "res", "tours");
            let tourServiceBehaviour = new electronRendererTourService_1.ElectronRendererTourService(tourConfigPath);
            tour_1.tourService.init(tourServiceBehaviour);
            let onlineMarketingService = new onlineMarketingService_1.OnlineMarketingService();
            marketingService_1.marketingService.init(onlineMarketingService);
            personalizedBannerService_1.personalizedBannerService.init(localStoragePersistent);
            brazeMarketing_1.brazeMarketing.init();
            let onlineNotificationService = new onlineNotificationService_1.OnlineNotificationService();
            notificationService_1.notificationService.init(onlineNotificationService);
            this.stoppableBehaviours.push(tourServiceBehaviour);
            let shouldInstallWle = await wleService_1.wleService.shouldInstallWle();
            let sharedDataFolderExists = await osService_1.osService.exists(osService_1.osService.wavesSharedDataPath);
            let wleInstallResult;
            if (sharedDataFolderExists) {
                if (shouldInstallWle) {
                    wleInstallResult = await session_1.session.installOrUpdateWle();
                }
                let showstoppersOn = wleInstallResult?.description === translation_1.translation.PROGRESS__VALIDATION_FAILED_TITLE;
                let latestWleInstalled = !shouldInstallWle || wleInstallResult.success && !showstoppersOn;
                if (showstoppersOn) {
                    logger_1.logger.info(`${this.constructor.name}::init showstoppers detected, WLE installation on hold`);
                }
                if (latestWleInstalled) {
                    await wleService_1.wleService.getVersion();
                    shouldInstallWle = false;
                }
            }
            else {
                if (await wleService_1.wleService.isWleInstalled()) {
                    await wleService_1.wleService.getVersion();
                }
            }
            diagnostics_1.diagnostics.init(new diagnosisSplashBehaviour_1.DiagnosisSplashBehaviour(rendererID));
            await session_1.session.restoreSession(await (0, rendererProcessCommon_1.isWindowVisible)(), !sharedDataFolderExists || shouldInstallWle);
            if (session_1.session.currentlyLoggedIn) {
                result.defaultViewType = (0, common_2.getDefaultViewKeyTypeAfterLogin)().key;
                if (session_1.session.metadata.subscriptionTier === types_8.eSubscriptionTier.none && session_1.session.hasNonSubscriptionProducts()) {
                    result.defaultViewType = common_2.MAIN_VIEWS.products.key;
                }
            }
            else if (osService_1.osService.metadata.isAIO) {
                result.defaultViewType = common_2.MAIN_VIEWS.products.key;
            }
            if (!!fileAssociation_1.fileAssociation.peek()) {
                result.defaultViewType = types_3.eMainViewType.offline;
            }
            else if (!!protocolURL_1.protocolURL.peek()) {
                result.defaultViewType = (0, common_2.getDefaultViewFromUrl)(protocolURL_1.protocolURL.peek()).key;
                result.selectedProductNames = (0, common_2.getProductCodesFromUrl)(protocolURL_1.protocolURL.peek());
            }
            if (userSettings_1.userSettings.advancedMode.useStyleOverrides) {
                themeService_1.themeService.setStyleOverrides(userSettings_1.userSettings.advancedMode.useStyleOverrides);
            }
            await marketingService_1.marketingService.precacheData();
            this.handleWindow();
            await new Promise(doneRender => (0, client_1.createRoot)(this.appRootElement)
                .render(React.createElement(application_1.Application, { initResult: result, onFirstRender: (0, lodash_1.debounce)(doneRender, common_5.RENDER_DEBOUNCE_MS) })));
            await (0, utils_1.sleep)(common_5.RENDER_DEBOUNCE_MS);
            result.status = types_1.eInitializationValidationResult.success;
            splash_1.splashService.onApplicationReady.notify({ result: result.status, errorMessage: result.errorMessage });
            offlineInstallerService_1.offlineInstallerService.isAppWindowOn = true;
            if (!splash_1.splashService.restartOnSplash) {
                fileAssociation_1.fileAssociation.loadIfPersisted();
            }
            if (!wleService_1.wleService.wleAvailable) {
                await session_1.session.showWleNotInstalledMessage();
            }
            await session_1.session.showUserConsentDialogIfNeeded();
            await session_1.session.showPaymentIssueDialogIfNecessary();
            if (userSettings_1.userSettings.advancedMode.warnOnOutdatedVersion && await (0, common_5.shouldShowOutdatedVersionDialog)()) {
                setTimeout(() => dialogService_1.dialogService.showCustomDialog(types_7.eCustomDialog.outdatedCentralVersion), common_5.RENDER_DEBOUNCE_MS);
            }
            else if (protocolURL_1.protocolURL.peek()) {
                protocolURL_1.protocolURL.onOpenProtocolURL.notify(protocolURL_1.protocolURL.peek());
            }
            else if (!fileAssociation_1.fileAssociation.peek()) {
                await session_1.session.showPromotionPopups();
                tour_1.tourService.showWelcomeTourIfAppropriate();
            }
            logger_1.logger.critical("RendererInitialization::init completed");
            return result;
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            logger_1.logger.error("RendererInitialization::init failed", parsedError);
            result.errorMessage = parsedError.message;
            return result;
        }
    }
    static getServerUriTitle() {
        let result = centralRemoteConfiguration_1.centralRemoteConfiguration.isDefault ? "" : centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri;
        let customHeaders = Object.keys(centralRemoteConfiguration_1.centralRemoteConfiguration.customHeaders)
            .filter(k => centralRemoteConfiguration_1.centralRemoteConfiguration.customHeaders[k]?.toString()?.toLowerCase() === "true");
        if (customHeaders.length > 0) {
            result = `${result || centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri} (${customHeaders.join(",")})`;
        }
        return result;
    }
    terminate() {
        try {
            this.stoppableBehaviours.forEach(b => b.stop());
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            logger_1.logger.error("RendererInitialization::terminate failed to stop behaviours", parsedError);
        }
    }
    static getAppTitle() {
        return [appInformationService_1.appInformationService.name,
            (0, common_4.versionMajorMinorFixToString)(appInformationService_1.appInformationService.version),
            RendererInitialization.getServerUriTitle(),
            osService_1.osService.metadata.isVenue ? translation_1.translation.GENERAL__VENUE_MODE__TITLE : (osService_1.osService.metadata.isAIO ? translation_1.translation.GENERAL__AIO_MODE__TITLE : "")
        ].filter(s => !!s).join(" ");
    }
    setCustomRepositories() {
        (0, common_5.getSwitchValue)(types_4.eCommandLineSwitch.customRepositories)?.split(",")?.forEach(repo => {
            let [repoKey, repoValue] = repo.split("=");
            try {
                InstlWrapper_1.instlWrapper.setRepoRev(Number.parseInt(repoKey), Number.parseInt(repoValue));
            }
            catch (e) {
                logger_1.logger.warn("RendererInitialization setCustomRepositories unable to parse", repo);
            }
        });
    }
    handleWindow() {
        window.onbeforeunload = () => {
            if (!shutdown_1.shutdownService.isShutDownAllowed()) {
                return false;
            }
            this.terminate();
        };
    }
}
exports.RendererInitialization = RendererInitialization;
