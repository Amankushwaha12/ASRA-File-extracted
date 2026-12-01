"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MainInitialization = void 0;
const electron_1 = require("electron");
const os_1 = require("os");
const path_1 = require("path");
const fs_1 = require("fs");
const semver_1 = __importDefault(require("semver"));
const types_1 = require("../types");
const electronMainAppVersion_1 = require("../../appInformation/behaviours/electronMainAppVersion");
const autoupdate_1 = require("../../autoupdate/autoupdate");
const nodeOSService_1 = require("../../os/behaviours/nodeOSService");
const osService_1 = require("../../os/osService");
const connection_1 = require("../../network/connection");
const appInformationService_1 = require("../../appInformation/appInformationService");
const electronMainUpdate_1 = require("../../autoupdate/behaviours/electronMainUpdate");
const logger_1 = require("../../log/logger");
const electronMainConsoleBridge_1 = require("../../log/behaviours/electronMainConsoleBridge");
const electronMainConsoleLogger_1 = require("../../log/behaviours/electronMainConsoleLogger");
const electronMainFileLogger_1 = require("../../log/behaviours/electronMainFileLogger");
const mainNetworkStatus_1 = require("../../network/behaviours/mainNetworkStatus");
const fetchBehaviour_1 = require("../../network/behaviours/fetchBehaviour");
const userSettings_1 = require("../../configuration/user/userSettings");
const electronJsonFile_1 = require("../../persistence/behaviours/electronJsonFile");
const types_2 = require("../../os/types");
const electronMainAppProgressReporter_1 = require("../../progress/behaviours/electronMainAppProgressReporter");
const appProgressReporter_1 = require("../../progress/appProgressReporter");
const windowSettings_1 = require("../../configuration/window/windowSettings");
const fileAssociation_1 = require("../../fileAssociation/fileAssociation");
const types_3 = require("../../types");
const nodeDnsResolver_1 = require("../../network/behaviours/nodeDnsResolver");
const translation_1 = require("../../translation/translation");
const en_us_1 = require("../../translation/translations/en_us");
const splash_1 = require("../../splash/splash");
const electronMainSplashScreen_1 = require("../../splash/behaviours/electronMainSplashScreen");
const utils_1 = require("../../utils");
const types_4 = require("./types");
const migrations_1 = require("../../migrations/migrations");
const types_5 = require("../../migrations/types");
const centralSettings_1 = require("../../configuration/central/centralSettings");
const failover_1 = require("../../failover/failover");
const electronMainFailover_1 = require("../../failover/behaviours/electronMainFailover");
const electronWindowFactory_1 = require("./electronWindowFactory");
const electronMainErrorCommon_1 = require("../../error/behaviours/electronMainErrorCommon");
const common_1 = require("../../version/common");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const electronCentralRemoteConfiguration_1 = require("../../configuration/remote/behaviours/electronCentralRemoteConfiguration");
const dummyPersistence_1 = require("../../persistence/behaviours/dummyPersistence");
const common_2 = require("../../os/behaviours/common");
const dialogService_1 = require("../../dialog/dialogService");
const electronMainSelectFolder_1 = require("../../dialog/behaviours/electronMainSelectFolder");
const electronMainAppPaths_1 = require("../../os/behaviours/helpers/electronMainAppPaths");
const electronMainQuitRelaunch_1 = require("../../os/behaviours/helpers/electronMainQuitRelaunch");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const electronMainExecuteProcess_1 = require("../../externalProcess/behaviours/electronMainExecuteProcess");
const electronMainLiveProcess_1 = require("../../externalProcess/behaviours/electronMainLiveProcess");
const externalDevices_1 = require("../../externalDevices/externalDevices");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
const common_3 = require("./common");
const promiseFactory_1 = require("../../async/promiseFactory");
const electronMainUserSettings_1 = require("../../configuration/user/behaviours/electronMainUserSettings");
const electronMainSystemMetadata_1 = require("../../os/behaviours/helpers/electronMainSystemMetadata");
const openExternal_1 = require("../../externalProcess/openExternal");
const electronMainOpenWithExternalProcess_1 = require("../../externalProcess/behaviours/electronMainOpenWithExternalProcess");
const electronMainEncryptedStorage_1 = require("../../persistence/behaviours/electronMainEncryptedStorage");
const themeService_1 = require("../../theme/themeService");
const electronMainTheme_1 = require("../../theme/behaviours/electronMainTheme");
const electronMainCreateSysInfo_1 = require("../../os/behaviours/helpers/electronMainCreateSysInfo");
const elevatedProcess_1 = require("../../externalProcess/elevatedProcess");
const smJobblessProccess_1 = require("../../externalProcess/behaviours/smJobblessProccess");
const adminProcess_1 = require("../../externalProcess/behaviours/adminProcess");
const electronMainGetSize_1 = require("../../os/behaviours/helpers/electronMainGetSize");
const electronMainShellVersion_1 = require("../../os/behaviours/helpers/electronMainShellVersion");
const electronMainAppFocus_1 = require("../../os/behaviours/helpers/electronMainAppFocus");
const electronMainInstallWle_1 = require("../../wle/behaviours/helpers/electronMainInstallWle");
const protocolURL_1 = require("../../protocolURI/protocolURL");
const electronMainProtocolURI_1 = require("../../protocolURI/behaviours/electronMainProtocolURI");
const diagnosisReportProcess_1 = require("../../centralProcesses/diagnosisReportProcess");
const types_6 = require("../../centralProcesses/types");
const nodeCrypto_1 = require("../../crypto/behaviours/nodeCrypto");
const cryptoService_1 = require("../../crypto/cryptoService");
const wleService_1 = require("../../wle/wleService");
const icon_1 = require("../../icon/icon");
const shellWle_1 = require("../../wle/behaviours/shellWle");
const disk_1 = require("../../disk/disk");
const electronMainSaveAs_1 = require("../../dialog/behaviours/electronMainSaveAs");
const nodeMainDownload_1 = require("../../network/behaviours/nodeMainDownload");
const shellInstl_1 = require("../../instl/behaviours/shell/shellInstl");
const InstlWrapper_1 = require("../../instl/InstlWrapper");
const yaml_1 = require("../../yaml/yaml");
const nodeYamlToString_1 = require("../../yaml/behaviours/nodeYamlToString");
const diagnostics_1 = require("../../diagnosis/diagnostics");
const diagnosisMainBehaviour_1 = require("../../diagnosis/behaviours/diagnosisMainBehaviour");
const dummyStyleOverrideBehaviour_1 = require("../../theme/behaviours/dummyStyleOverrideBehaviour");
const nodeLicensingAndNetworkDiagnosisReport_1 = require("../../diagnosis/reporters/nodeLicensingAndNetworkDiagnosisReport");
const nodeDnsDiagnosisReport_1 = require("../../diagnosis/reporters/nodeDnsDiagnosisReport");
const versionDiagnosisReport_1 = require("../../diagnosis/reporters/versionDiagnosisReport");
const nodeVmDiagnosisReport_1 = require("../../diagnosis/reporters/nodeVmDiagnosisReport");
const nodeWlsDiagnosisReport_1 = require("../../diagnosis/reporters/nodeWlsDiagnosisReport");
const nodeSystemDiagnosisReport_1 = require("../../diagnosis/reporters/nodeSystemDiagnosisReport");
const nodeWindowsStartupDiagnosisReport_1 = require("../../diagnosis/reporters/nodeWindowsStartupDiagnosisReport");
const instlYaml_1 = require("../../instl/behaviours/shell/yaml/instlYaml");
const nodeWaveShellDiagnosisReport_1 = require("../../diagnosis/reporters/nodeWaveShellDiagnosisReport");
const nodeFontsDiagnosisReport_1 = require("../../diagnosis/reporters/nodeFontsDiagnosisReport");
const electronMainStorage_1 = require("../../persistence/behaviours/electronMainStorage");
const permissionDiagnosisReporter_1 = __importDefault(require("../../diagnosis/reporters/permissionDiagnosisReporter"));
const wleDevicesDiagnosisReport_1 = __importDefault(require("../../diagnosis/reporters/wleDevicesDiagnosisReport"));
const nodeInstlDiagnosisReport_1 = __importDefault(require("../../diagnosis/reporters/nodeInstlDiagnosisReport"));
const nodeHelperDiagnosisReporter_1 = __importDefault(require("../../diagnosis/reporters/nodeHelperDiagnosisReporter"));
const splashScreenWidth = 750;
const splashScreenHeight = 500;
let fileAssociationBehaviour;
let setIconBehaviour;
let forceBrowserWindowToBeVisible = false;
let NodeDisk;
let DriveFromPath;
if (process.platform === common_2.NODE_MAC_PROCESS_PLATFORM) {
    fileAssociationBehaviour = new (require("../../fileAssociation/behaviours/electronMainFileAssociation").ElectronMainFileAssociation)();
    setIconBehaviour = new (require("../../icon/behaviours/macNodeSetIcon").MacNodeSetIcon)();
    NodeDisk = new (require("../../disk/behaviours/macNodeDisk").MacNodeDisk)();
    DriveFromPath = new (require("../../disk/behaviours/macExtractDriveFromPath").MacExtractDriveFromPath)();
}
else {
    fileAssociationBehaviour = new (require("../../fileAssociation/behaviours/electronWinMainFileAssociation").ElectronWinMainFileAssociation)();
    setIconBehaviour = new (require("../../icon/behaviours/winNodeSetIcon").WinNodeSetIcon)();
    NodeDisk = new (require("../../disk/behaviours/winNodeDisk").WinNodeDisk)();
    DriveFromPath = new (require("../../disk/behaviours/winExtractDriveFromPath").WinExtractDriveFromPath)();
    logger_1.logger.log("forceBrowserWindowToBeVisible", forceBrowserWindowToBeVisible);
}
class MainInitialization {
    constructor() {
        this.stoppableBehaviours = [];
        this.storageBehaviours = [];
    }
    async init() {
        let result = {
            status: types_1.eInitializationValidationResult.success,
            updateRequired: true,
            eulaRequired: true,
            mainWindow: null,
            splashWindow: null
        };
        try {
            logger_1.logger.addBehaviour(new electronMainConsoleLogger_1.ElectronMainConsoleLogger());
            logger_1.logger.critical(`${this.constructor.name}::init starts`);
            translation_1.translation.addLanguages(en_us_1.en_us);
            shellProcess_1.shellProcess.init(new electronMainExecuteProcess_1.ElectronMainExecuteProcess(), new electronMainLiveProcess_1.ElectronMainLiveProcess());
            osService_1.osService.init(new nodeOSService_1.NodeOSService(new electronMainAppPaths_1.ElectronMainAppPaths(), new electronMainQuitRelaunch_1.ElectronMainQuitRelaunch(), await electronMainSystemMetadata_1.ElectronMainSystemMetadata.create(), new electronMainCreateSysInfo_1.ElectronMainCreateSysInfo(), new electronMainGetSize_1.ElectronMainGetSize(), new electronMainShellVersion_1.ElectronMainShellVersion(), new electronMainAppFocus_1.ElectronMainAppFocus()));
            cryptoService_1.cryptoService.init(new nodeCrypto_1.NodeCrypto());
            elevatedProcess_1.elevatedProcess.init((0, utils_1.canRunHelperTool)() ? new smJobblessProccess_1.SmJobBlessProcess() : new adminProcess_1.AdminProcess());
            disk_1.disk.init(NodeDisk, DriveFromPath);
            MainInitialization.buildApplicationLevelUI(false);
            appInformationService_1.appInformationService.init(new electronMainAppVersion_1.ElectronMainAppVersion());
            this.getWindowIDBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_3.GET_WINDOW_ID, window => (0, promiseFactory_1.resolve)(window.id));
            this.isWindowVisibleBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_3.IS_WINDOW_VISIBLE, window => (0, promiseFactory_1.resolve)(window.isVisible()));
            let settingsFileName = osService_1.osService.concatPath(osService_1.osService.wavesPreferencePath, centralSettings_1.centralSettings.settingsFileName);
            if ((0, common_3.isSwitchOn)(types_4.eCommandLineSwitch.noStartupValidations)) {
                logger_1.logger.warn(`${this.constructor.name}::init skipping validations`, common_3.ELECTRON_COMMAND_LINE_ARGUMENTS[types_4.eCommandLineSwitch.noStartupValidations].description);
            }
            else {
                let initializerValidators = [];
                if (osService_1.osService.osType === types_2.eOSType.mac) {
                    initializerValidators.push(new (require("../validators/electronMacInitializerValidator").ElectronMacInitializerValidator)(settingsFileName));
                }
                else {
                    initializerValidators.push(new (require("../validators/electronWindowsInitializerValidator").ElectronWindowsInitializerValidator)());
                }
                for (let validator of initializerValidators) {
                    let validatorResult = await validator.validate(result);
                    if (validatorResult !== types_1.eInitializationValidationResult.success) {
                        logger_1.logger.critical(`${this.constructor.name}::init validator[${validator.constructor.name}] result ${types_1.eInitializationValidationResult[validatorResult]}`);
                        result.status = validatorResult;
                        return result;
                    }
                }
            }
            let settingsFilePersistentBehaviour = new electronJsonFile_1.ElectronJsonFile(settingsFileName);
            let userSettingsBehaviour = new electronMainUserSettings_1.ElectronMainUserSettings();
            this.storageBehaviours.push(settingsFilePersistentBehaviour, new electronMainEncryptedStorage_1.ElectronMainEncryptedStorage(settingsFilePersistentBehaviour));
            let protocolURIBehaviour = new electronMainProtocolURI_1.ElectronMainProtocolURI();
            this.exitIfOnAppInstallation();
            await userSettingsBehaviour.init(settingsFilePersistentBehaviour);
            userSettings_1.userSettings.init(userSettingsBehaviour);
            if (userSettings_1.userSettings.systemId.id === userSettings_1.userSettings.defaults.systemId.id) {
                await userSettings_1.userSettings.update({ systemId: { id: cryptoService_1.cryptoService.uuid() } });
            }
            themeService_1.themeService.init(new electronMainTheme_1.ElectronMainTheme(), new dummyStyleOverrideBehaviour_1.DummyStyleOverrideBehaviour());
            await windowSettings_1.windowSettings.init(settingsFilePersistentBehaviour);
            logger_1.logger.minLogCategory = userSettings_1.userSettings.log.minLogCategory;
            logger_1.logger.addBehaviour(new electronMainFileLogger_1.ElectronMainFileLogger(userSettings_1.userSettings.log.logsFolder));
            logger_1.logger.addBehaviour(new electronMainConsoleBridge_1.ElectronMainConsoleBridge());
            userSettings_1.userSettings.onChange.subscribe(settings => logger_1.logger.minLogCategory = settings.log.minLogCategory);
            centralRemoteConfiguration_1.centralRemoteConfiguration.init(new electronCentralRemoteConfiguration_1.ElectronCentralRemoteConfiguration(), new dummyPersistence_1.DummyPersistence());
            let fetchBehaviour = new fetchBehaviour_1.FetchBehaviour();
            let fetchDownload = new nodeMainDownload_1.NodeMainDownload();
            connection_1.connection.init(fetchBehaviour, new mainNetworkStatus_1.MainNetworkStatus(), fetchDownload, new nodeDnsResolver_1.NodeDnsResolver());
            this.stoppableBehaviours.push(fetchBehaviour, fetchDownload);
            appProgressReporter_1.appProgressReporter.init(new electronMainAppProgressReporter_1.ElectronMainAppProgressReporter());
            MainInitialization.logStartupInfo();
            let autoupdateStartupPersistStorage = new electronMainStorage_1.ElectronMainStorage();
            fileAssociation_1.fileAssociation.init(fileAssociationBehaviour, autoupdateStartupPersistStorage);
            protocolURL_1.protocolURL.init(protocolURIBehaviour, autoupdateStartupPersistStorage);
            protocolURL_1.protocolURL.loadIfPersisted();
            protocolURIBehaviour.onOpenProtocolURL.subscribe(url => url.href.includes("server-changed") && result?.mainWindow?.reload());
            this.stoppableBehaviours.push(fileAssociationBehaviour, protocolURIBehaviour);
            let externalDevicesBehaviour;
            if (osService_1.osService.osType === types_2.eOSType.mac) {
                externalDevicesBehaviour = await require("../../externalDevices/behaviours/electronMainMacExternalDevice")
                    .ElectronMainMacExternalDevice.create();
            }
            else {
                externalDevicesBehaviour = await require("../../externalDevices/behaviours/electronMainWindowsExternalDevice")
                    .ElectronMainWindowsExternalDevice.create();
            }
            externalDevices_1.externalDevices.init(externalDevicesBehaviour);
            this.stoppableBehaviours.push(externalDevicesBehaviour);
            openExternal_1.openExternal.init(new electronMainOpenWithExternalProcess_1.ElectronMainOpenWithExternalProcess());
            autoupdate_1.autoUpdate.init(new electronMainUpdate_1.ElectronMainUpdate());
            let migrationsResult = await migrations_1.migrations.migrate();
            if (migrationsResult === types_5.eCentralMigrationResult.fail) {
                logger_1.logger.warn(`${this.constructor.name}::init data migrations have failed`);
            }
            let wleLocation = osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Modules");
            dialogService_1.dialogService.init(new electronMainSelectFolder_1.ElectronMainSelectFolder(), new electronMainSaveAs_1.ElectronMainSaveAs());
            wleService_1.wleService.init(new shellWle_1.ShellWle(wleLocation, electronMainInstallWle_1.ElectronMainInstallWle.create()));
            let shouldInstallWle = await wleService_1.wleService.shouldInstallWle();
            if (shouldInstallWle) {
                logger_1.logger.error(`${this.constructor.name}::init WLE should be installed/updated`);
            }
            icon_1.icon.init(setIconBehaviour);
            let electronMainSplashScreen = new electronMainSplashScreen_1.ElectronMainSplashScreen();
            splash_1.splashService.init(electronMainSplashScreen, electronMainSplashScreen);
            diagnostics_1.diagnostics.init(new diagnosisMainBehaviour_1.DiagnosisMainBehaviour(MainInitialization.getDiagnosisConstructors()));
            yaml_1.Yaml.init(new nodeYamlToString_1.NodeYamlToString());
            InstlWrapper_1.instlWrapper.init(new shellInstl_1.ShellInstl());
            await instlYaml_1.InstlYaml.init();
            if ((0, common_3.isSwitchOn)(types_4.eCommandLineSwitch.diagnosis)) {
                await MainInitialization.generateDiagnosisReport();
            }
            splash_1.splashService.onShowApp.subscribe(_state => {
                logger_1.logger.verbose(`${this.constructor.name}::init show central`);
                if (splash_1.splashService.restartOnSplash) {
                    return;
                }
                MainInitialization.buildApplicationLevelUI(true);
                if (forceBrowserWindowToBeVisible) {
                    return;
                }
                result.mainWindow && result.mainWindow.show();
                result.splashWindow && result.splashWindow.hide();
            });
            splash_1.splashService.onShowSplash.subscribe(_show => {
                logger_1.logger.verbose(`${this.constructor.name}::init show splash`);
                MainInitialization.buildApplicationLevelUI(false);
                if (forceBrowserWindowToBeVisible) {
                    return;
                }
                result.mainWindow && result.mainWindow.hide();
                result.splashWindow && result.splashWindow.show();
            });
            splash_1.splashService.onPrepareApplication.subscribe(async (_prepare) => {
                logger_1.logger.verbose(`${this.constructor.name}::init prepare application`);
                if (!result.mainWindow) {
                    logger_1.logger.critical(`${this.constructor.name}::init prepare application called but no renderer window exist`);
                    return;
                }
                let loaded = await MainInitialization.loadFile(result.mainWindow, "src/index.html", false);
                if (!loaded) {
                    logger_1.logger.critical(`${this.constructor.name}::init prepare application renderer process is dead...`);
                    (0, electronMainErrorCommon_1.showErrorDialogAndExitCentral)();
                    return;
                }
                windowSettings_1.windowSettings.handleWindow(result.mainWindow);
            });
            failover_1.failover.init(new electronMainFailover_1.ElectronMainFailover());
            await this.loadExtensions();
            result.splashWindow = MainInitialization.createSplashWindow();
            result.mainWindow = MainInitialization.createMainWindow();
            let splashAlive = await MainInitialization.loadFile(result.splashWindow, "src/splash.html", true);
            if (splashAlive) {
                splash_1.splashService.onShowSplash.notify(true);
            }
            else {
                result.status = types_1.eInitializationValidationResult.failedGeneric;
                logger_1.logger.critical(`${this.constructor.name}::init browser window has crashed... Central will not open`);
            }
            logger_1.logger.critical(`${this.constructor.name}::init completed`);
        }
        catch (e) {
            let parsedError = types_3.CentralError.parse(e);
            try {
                translation_1.translation.addLanguages(en_us_1.en_us);
                diagnostics_1.diagnostics.init(new diagnosisMainBehaviour_1.DiagnosisMainBehaviour(MainInitialization.getDiagnosisConstructors()));
                let reports = await diagnostics_1.diagnostics.diagnose();
                let reportFile = (0, path_1.join)((0, os_1.tmpdir)(), `diagnosis${Math.floor(Math.random() * 1000)}.txt`);
                (0, fs_1.writeFileSync)(reportFile, JSON.stringify(reports));
            }
            catch (diagnosisErr) {
                let err = types_3.CentralError.parse(diagnosisErr);
                logger_1.logger.critical("running diagnosis failed! ", err);
            }
            logger_1.logger.critical(`${this.constructor.name}::init failed`, parsedError);
            result.status = types_1.eInitializationValidationResult.failedGeneric;
        }
        return result;
    }
    terminate() {
        try {
            this.stoppableBehaviours.forEach(s => s.stop());
        }
        catch (e) {
            let parsedError = types_3.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::terminate has failed to stop behaviours`, parsedError);
        }
    }
    static async loadFile(window, file, isSplash) {
        let result = false;
        try {
            await window.loadFile(file);
            result = await (isSplash ? failover_1.failover.isSplashScreenAlive() : failover_1.failover.isRendererAlive());
        }
        catch (e) {
            let parsedError = types_3.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::loadFile failed to load [${file}]`, parsedError);
        }
        return result;
    }
    static logStartupInfo() {
        let newLineThenIndent = `${osService_1.osService.newLineSeparator}\t`;
        logger_1.logger.critical([`${this.constructor.name}::init`,
            `Central version ${(0, common_1.versionMajorMinorFixToString)(appInformationService_1.appInformationService.version)}`,
            appInformationService_1.appInformationService.buildInfo.buildNumber ? `Build Number ${appInformationService_1.appInformationService.buildInfo.buildNumber}` : undefined,
            `OS ${(0, common_1.versionMajorMinorFixToString)(osService_1.osService.osVersion)} [${(0, utils_1.enumValueToString)(types_2.eOSType, osService_1.osService.osType)}]`,
            `App path ${osService_1.osService.appPath}`,
            `AppData path ${osService_1.osService.appDataPath}`,
            `Logs path ${osService_1.osService.dumpPath}`,
            `Internal cache path ${osService_1.osService.internalCachePath}`,
            `Resources path ${osService_1.osService.externalResourcesPath}`,
            `Waves data path ${osService_1.osService.wavesDataPath}`,
            `Waves preferences path ${osService_1.osService.wavesPreferencePath}`,
            process.env["CentralRunAsAdmin"] === "Yes" ? "Running as Admin" : undefined
        ].filter(s => s).join(newLineThenIndent));
    }
    static createMainWindow() {
        return electronWindowFactory_1.electronWindowFactory.create({
            minWidth: windowSettings_1.windowSettings.minimum.width,
            minHeight: windowSettings_1.windowSettings.minimum.height,
            useContentSize: true,
            width: windowSettings_1.windowSettings.width,
            height: windowSettings_1.windowSettings.height,
            icon: osService_1.osService.concatPath(osService_1.osService.appPath, "build", "icon.icns"),
            show: forceBrowserWindowToBeVisible,
            webPreferences: {
                contextIsolation: false,
                allowRunningInsecureContent: false,
                nodeIntegration: true,
                devTools: (0, utils_1.isDev)()
            },
            fullscreenable: false
        });
    }
    static createSplashWindow() {
        return electronWindowFactory_1.electronWindowFactory.create({
            width: splashScreenWidth,
            height: splashScreenHeight,
            frame: false,
            modal: true,
            show: forceBrowserWindowToBeVisible,
            fullscreenable: false,
            resizable: false,
            webPreferences: {
                contextIsolation: false,
                allowRunningInsecureContent: false,
                nodeIntegration: true,
                devTools: (0, utils_1.isDev)()
            }
        });
    }
    async loadExtensions() {
        if (!(0, utils_1.isDev)()) {
            return;
        }
        let rdtPath = osService_1.osService.concatPath(osService_1.osService.appPath, "buildResources", "reactDevTools");
        try {
            if (osService_1.osService.existsSync(rdtPath)) {
                await electron_1.session.defaultSession.loadExtension(rdtPath, { allowFileAccess: true });
            }
        }
        catch (e) {
            logger_1.logger.warn(`${this.constructor.name}::loadExtensions failed to load DevTools`);
        }
    }
    static buildApplicationLevelUI(showEditMenu) {
        if ((0, utils_1.isDev)()) {
            return;
        }
        let menu = null;
        let isMac = process.platform === common_2.NODE_MAC_PROCESS_PLATFORM;
        if (isMac) {
            let appMenu = [isMac ? { role: "appMenu" } : { role: "fileMenu" }];
            if (showEditMenu) {
                appMenu.push({
                    label: "Edit",
                    submenu: [
                        { role: "cut" },
                        { role: "copy" },
                        { role: "paste" },
                        { role: "selectAll" }
                    ]
                });
            }
            menu = electron_1.Menu.buildFromTemplate(appMenu);
        }
        electron_1.Menu.setApplicationMenu(menu);
    }
    static async generateDiagnosisReport() {
        await new diagnosisReportProcess_1.DiagnosisReportProcess({
            username: '', userGuid: '', timeToken: '', loggedIn: true
        }, types_6.eCentralProcessSource.stabilityReport).perform();
    }
    static getDiagnosisConstructors() {
        let diagnosisClasses = [nodeSystemDiagnosisReport_1.NodeSystemDiagnosisReport,
            nodeLicensingAndNetworkDiagnosisReport_1.NodeLicensingAndNetworkDiagnosisReport, nodeFontsDiagnosisReport_1.NodeFontsDiagnosisReport,
            permissionDiagnosisReporter_1.default, wleDevicesDiagnosisReport_1.default,
            versionDiagnosisReport_1.VersionDiagnosisReport, nodeInstlDiagnosisReport_1.default, nodeDnsDiagnosisReport_1.NodeDnsDiagnosisReport,
            nodeWlsDiagnosisReport_1.NodeWlsDiagnosisReport, nodeWaveShellDiagnosisReport_1.NodeWaveShellDiagnosisReport];
        if (process.platform === common_2.NODE_MAC_PROCESS_PLATFORM && semver_1.default.gte(process.getSystemVersion(), types_3.MAC_OS_VERSION_THAT_DONT_USE_SUDO)) {
            diagnosisClasses.splice(3, 0, nodeHelperDiagnosisReporter_1.default);
        }
        if (process.platform === common_2.NODE_WIN_PROCESS_PLATFORM) {
            diagnosisClasses.splice(5, 0, nodeVmDiagnosisReport_1.NodeVmDiagnosisReport, nodeWindowsStartupDiagnosisReport_1.NodeWindowsStartupDiagnosisReport);
        }
        return diagnosisClasses;
    }
    exitIfOnAppInstallation() {
        const switchName = "reg_url_protocol_and_exit";
        if (["1", "true", "yes"].includes(electron_1.app.commandLine.getSwitchValue(switchName).toLowerCase())) {
            logger_1.logger.info(`MainInitialization::exitIfOnAppInstallation found ${switchName} set, finishing silent installation and exiting`);
            electron_1.app.quit();
        }
    }
}
exports.MainInitialization = MainInitialization;
