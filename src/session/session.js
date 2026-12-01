"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.session = exports.Session = void 0;
const lodash_1 = require("lodash");
const types_1 = require("./types");
const eventHandler_1 = require("../services/async/eventHandler");
const logger_1 = require("../services/log/logger");
const sessionData_1 = require("./sessionData");
const common_1 = require("./common");
const types_2 = require("../services/async/types");
const types_3 = require("../products/types");
const devicesService_1 = require("../services/devices/devicesService");
const types_4 = require("../services/types");
const types_5 = require("../services/os/types");
const userSettings_1 = require("../services/configuration/user/userSettings");
const types_6 = require("../services/centralProcesses/types");
const showstoppersValidator_1 = require("../services/centralProcesses/validators/showstoppersValidator");
const showstoppersValidatorWithDialog_1 = require("../services/centralProcesses/validators/showstoppersValidatorWithDialog");
const sourceTargetValidator_1 = require("../services/centralProcesses/validators/sourceTargetValidator");
const freeSpaceValidator_1 = require("../services/centralProcesses/validators/freeSpaceValidator");
const installAndActivate_1 = require("../services/centralProcesses/installAndActivate");
const onlineInstallation_1 = require("../services/centralProcesses/onlineInstallation");
const recoverLicenses_1 = require("../services/centralProcesses/recoverLicenses");
const createInstaller_1 = require("../services/centralProcesses/createInstaller");
const uninstall_1 = require("../services/centralProcesses/uninstall");
const repair_1 = require("../services/centralProcesses/repair");
const versionOrganizer_1 = require("../services/centralProcesses/versionOrganizer");
const bundleContentStore_1 = require("../products/stores/bundleContentStore");
const offlineInstallation_1 = require("../services/centralProcesses/offlineInstallation");
const types_7 = require("../services/devices/types");
const processWithDialog_1 = require("../services/centralProcesses/processWithDialog");
const sessionRefreshProcess_1 = require("./sessionRefreshProcess");
const chainedProcess_1 = require("../services/centralProcesses/chainedProcess");
const translation_1 = require("../services/translation/translation");
const dialogService_1 = require("../services/dialog/dialogService");
const types_8 = require("../services/dialog/types");
const types_9 = require("../services/version/types");
const productGuidsStore_1 = require("../products/stores/productGuidsStore");
const centralSettings_1 = require("../services/configuration/central/centralSettings");
const decorators_1 = require("../services/decorators/decorators");
const common_2 = require("../products/common");
const cleanup_1 = require("../services/centralProcesses/cleanup");
const completeCleanup_1 = require("../services/centralProcesses/completeCleanup");
const osService_1 = require("../services/os/osService");
const sessionRestoreProcess_1 = require("./sessionRestoreProcess");
const splashProcess_1 = require("../services/centralProcesses/splashProcess");
const common_3 = require("../services/version/common");
const compressDumpFolder_1 = require("../services/centralProcesses/compressDumpFolder");
const openExternal_1 = require("../services/externalProcess/openExternal");
const utils_1 = require("../services/utils");
const moveLicenses_1 = require("../services/centralProcesses/moveLicenses");
const permissionFixer_1 = require("../services/centralProcesses/permissionFixer");
const startupPermissionFixer_1 = require("../services/centralProcesses/startupPermissionFixer");
const createSysInfoProcess_1 = require("../services/centralProcesses/createSysInfoProcess");
const processWithRetry_1 = require("../services/centralProcesses/processWithRetry");
const filters_1 = require("../areas/products/filters");
const protocolURL_1 = require("../services/protocolURI/protocolURL");
const unsupportedOSValidator_1 = require("../services/centralProcesses/validators/unsupportedOSValidator");
const sessionRunProcessWithLoginToken_1 = require("./sessionRunProcessWithLoginToken");
const common_4 = require("../areas/shared/common");
const common_5 = require("../services/protocolURI/common");
const rosettaSupportValidatorWithDialog_1 = require("../services/centralProcesses/validators/rosettaSupportValidatorWithDialog");
const diagnosisReportProcess_1 = require("../services/centralProcesses/diagnosisReportProcess");
const onlineSubscriptionReadyProductsCollection_1 = require("../areas/products/online/onlineSubscriptionReadyProductsCollection");
const types_10 = require("../services/configuration/central/types");
const promiseFactory_1 = require("../services/async/promiseFactory");
const types_11 = require("./behaviours/types");
const common_6 = require("../services/initialization/behaviours/common");
const types_12 = require("../services/configuration/user/types");
const tour_1 = require("../areas/tour/tour");
const requireVMValidatorWithDialog_1 = require("../services/centralProcesses/validators/requireVMValidatorWithDialog");
const copyInstallationLink_1 = require("../areas/dialogs/copyInstallationLink");
const atbPromotion_1 = require("../areas/dialogs/atbPromotion");
const processWithAnalyticsEvent_1 = require("../services/centralProcesses/processWithAnalyticsEvent");
const types_13 = require("../services/analytics/types");
const brazeLicensingEvent_1 = require("../services/analytics/brazeLicensingEvent");
const analyticsService_1 = require("../services/analytics/analyticsService");
const unloadRunningProcesses_1 = require("../services/centralProcesses/unloadRunningProcesses");
const installWle_1 = require("../services/centralProcesses/installWle");
const shutdownWls_1 = require("../services/centralProcesses/shutdownWls");
const actions_1 = require("../services/dialog/actions");
const wavesData_1 = require("../services/configuration/waves/wavesData");
const common_7 = require("../areas/main/common");
const wleService_1 = require("../services/wle/wleService");
const uninstalledProductsStore_1 = require("../products/stores/uninstalledProductsStore");
const DUMMY_PROCESS_WAIT_MS = 250;
class Session {
    constructor() {
        this.onScanFinish = new eventHandler_1.EventHandler();
        this.onSessionDataChange = new eventHandler_1.EventHandler();
        this.onProcessStatusChanged = new eventHandler_1.EventHandler();
        this.onExternalInstallationRequest = new eventHandler_1.EventHandler();
        this.onExternalActivationRequest = new eventHandler_1.EventHandler();
        this.onExternalDeactivationRequest = new eventHandler_1.EventHandler();
        this.onExternalRequestComplete = new eventHandler_1.EventHandler();
        this.onLogout = new eventHandler_1.EventHandler();
        this.sessionMetadata = {
            subscriptionTier: types_10.eSubscriptionTier.none,
            hasNotActivated: false,
            hasActivated: false,
            hasDisconnected: false,
            newUser: false,
            hasUpdates: false
        };
        this.products = [];
        this.userDetails = null;
        this.remoteActions = [
            { actionName: types_1.eRemoteAction.moveLicenses, func: this.remoteActivation, processSource: types_6.eCentralProcessSource.customUrlInstallRequest },
            { actionName: types_1.eRemoteAction.install, func: this.remoteInstallation, processSource: types_6.eCentralProcessSource.customUrlInstallRequest },
            { actionName: types_1.eRemoteAction.diagnose, func: this.runDiagnosisReport, processSource: types_6.eCentralProcessSource.stabilityReport }
        ];
        (0, utils_1.globalize)(this);
    }
    get currentUserGuid() {
        return this.data.userGuid;
    }
    get currentUserName() {
        return this.data.username;
    }
    get currentTimeToken() {
        return this.data.timeToken;
    }
    get currentlyLoggedIn() {
        return this.data.loggedIn;
    }
    get mainDevice() {
        return devicesService_1.devicesService.physicalDevices.find(device => device.type === types_7.eDeviceType.computer);
    }
    get currentUserDetails() {
        return this.userDetails;
    }
    async init(sessionDataPersistenceBehaviour, loginBehaviour, getUserDetailsBehaviour, getProductsBehaviour) {
        this.loginBehaviour = loginBehaviour;
        this.getProductsBehaviour = getProductsBehaviour;
        this.userDetailsBehaviour = getUserDetailsBehaviour;
        this.data = await sessionData_1.SessionData.create(sessionDataPersistenceBehaviour);
        devicesService_1.devicesService.onPhysicalDevicesChanged.subscribe(_devices => this.refresh("Devices changed ", types_1.eGetProductsTypes.licenses));
        protocolURL_1.protocolURL.onOpenProtocolURL.subscribe(url => {
            this.handleUrlAction(url);
        });
        this.updateSessionMetadata();
    }
    static getRemoteActionFromUrl(url) {
        let relevantAction = undefined;
        for (let action of Object.values(types_1.eRemoteAction)) {
            if ((0, common_5.hasPath)(url, action)) {
                relevantAction = action;
                break;
            }
        }
        return relevantAction;
    }
    async handleUrlAction(url) {
        let relevantActionType = Session.getRemoteActionFromUrl(url);
        if (relevantActionType) {
            let remoteAction = this.remoteActions.find(action => action.actionName === relevantActionType);
            let callbackFunc = remoteAction.func;
            let secondRequest = false;
            if (remoteAction.processSource === types_6.eCentralProcessSource.customUrlInstallRequest) {
                if (url.href.endsWith(relevantActionType)) {
                    logger_1.logger.warn(`handleUrlAction:init install request without parameters... holding for another one`, url.href);
                    setTimeout(() => !secondRequest && this.runActionFromConfig(types_6.eCentralProcessSource.customUrlInstallRequest, url.href, Session.parseURLRequest(url), callbackFunc), common_1.INSTALL_FROM_CONFIG_THROTTLE_MS);
                }
                else {
                    secondRequest = true;
                    await this.runActionFromConfig(types_6.eCentralProcessSource.customUrlInstallRequest, url.href, Session.parseURLRequest(url), callbackFunc);
                }
            }
            else {
                await callbackFunc(remoteAction.processSource, Session.parseURLRequest(url), url.href, { status: types_1.eExternalProcessRequestStatus.success });
            }
        }
    }
    async installOrUpdateWle(withDialog) {
        let process = new installWle_1.InstallWle(this.data, types_6.eCentralProcessSource.installOrUpdateWle, [new showstoppersValidator_1.ShowstoppersValidator()]);
        let wleAlreadyInstalled = await wleService_1.wleService.isWleInstalled();
        if (wleAlreadyInstalled) {
            process = this.chainUnloadRunningProcesses(process);
        }
        if (withDialog) {
            process = Session.withDialog(process, common_4.eAutoClosing.all);
        }
        let result = await process.perform();
        if (!result.success) {
            logger_1.logger.critical(`Session::installOrUpdateWle WLE is not installed or found`);
        }
        return result;
    }
    async showWleNotInstalledMessage() {
        let showStoppersValidator = new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog();
        let processResult = {
            success: wleService_1.wleService.wleAvailable && !wleService_1.wleService.wleInstallValidationFailed,
            description: wleService_1.wleService.wleInstallValidationFailed ? translation_1.translation.PROGRESS__VALIDATION_FAILED_TITLE : "",
            title: "", duration: 0
        };
        if (processResult.description === translation_1.translation.PROGRESS__VALIDATION_FAILED_TITLE) {
            let validationResult = await showStoppersValidator.validate();
            if (validationResult.status === types_6.eValidationStatus.success) {
                processResult = await this.installOrUpdateWle(true);
                if (processResult.success) {
                    await this.refresh("WLE installation after showstopper close");
                }
            }
        }
        if (!processResult.success) {
            await dialogService_1.dialogService.showDialog({
                title: translation_1.translation.INSTALL_WLE_PROCESS__FAILED_TITLE,
                message: translation_1.translation.INSTALL_WLE_PROCESS__FAILED_MESSAGE,
                closeable: false,
                actions: [
                    new actions_1.DialogActionButton("contactSupport", types_8.eDialogResult.ok, translation_1.translation.INSTALL_WLE_PROCESS__FAILED__LEARN_MORE, () => openExternal_1.openExternal.open(wavesData_1.wavesData.installWleLearnMore), "nondescript", true),
                    new actions_1.DialogActionButton("restart", types_8.eDialogResult.ok, translation_1.translation.INSTALL_WLE_PROCESS__FAILED__RESTART, () => osService_1.osService.closeApp(true))
                ],
                className: "generic ok"
            });
        }
    }
    doOnRefreshComplete(products, licenseFiles, _devices, loginChange) {
        this.products = products;
        uninstalledProductsStore_1.uninstalledProductsStore.removeInstalled(products);
        this.updateSessionMetadata();
        this.onSessionDataChange.notify({ loggedIn: this.data.loggedIn, timeToken: this.data.timeToken, userGuid: this.data.userGuid, username: this.data.username, loginChange });
        this.refreshDeviceNickNames(licenseFiles);
        this.onScanFinish.notify({ products: products, licenseFiles: licenseFiles });
        let knownProducts = this.products.filter(p => p.availability !== types_3.eAvailability.internal);
        logger_1.logger.info(`${this.constructor.name}::doOnRefreshComplete 
	* Products:      [${knownProducts.length}]
	* License files: [${licenseFiles.length}]
	* Main device:   [${this.mainDevice?.id ?? "N/A"}]`);
    }
    async refresh(reason, requestType = types_1.eGetProductsTypes.full) {
        return await this.runProcess(Session.withDialog(this.getRefreshProcess(reason, requestType), common_4.eAutoClosing.all));
    }
    async cleanup(relaunch) {
        let process = new cleanup_1.Cleanup(this.data);
        if (osService_1.osService.osType === types_5.eOSType.windows) {
            process = new chainedProcess_1.ChainedProcess(new shutdownWls_1.ShutdownWls(this.data, types_6.eCentralProcessSource.clearCache, []), process, types_6.eProcessWeight.tiny, process.processMessage, process.processMessage, false, true);
        }
        let result = await this.runProcess(Session.withDialog(process, common_4.eAutoClosing.success));
        if (result.success) {
            await osService_1.osService.closeApp(relaunch);
        }
        return result;
    }
    async runCompleteCleanup() {
        let process = new completeCleanup_1.CompleteCleanup(this.data, types_6.eCentralProcessSource.completeCleanup, [new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog()]);
        let result = await this.runProcess(Session.withDialog(process, common_4.eAutoClosing.success));
        if (result.success) {
            await osService_1.osService.closeApp(true);
        }
        return result;
    }
    async compressDumpFolder(includeSysInfo) {
        let process;
        let digitsOnlyDate = (0, utils_1.dateFormat)(new Date(), centralSettings_1.centralSettings.digitsOnlyDateFormat);
        let zipFilePath = osService_1.osService.concatPath(osService_1.osService.dumpPath, `${exports.session.currentUserGuid || "Offline"}-${digitsOnlyDate}.zip`);
        let excludePatterns = includeSysInfo ? [] : ["**/*.nfo", "**/*.spx"];
        process = new compressDumpFolder_1.CompressDumpFolder(this.data, types_6.eCentralProcessSource.compressLogsFolder, zipFilePath, excludePatterns);
        process = new chainedProcess_1.ChainedProcess(new diagnosisReportProcess_1.DiagnosisReportProcess(this.data, types_6.eCentralProcessSource.compressLogsFolder), process, types_6.eProcessWeight.medium, process.processMessage, "", false);
        if (includeSysInfo) {
            process = new chainedProcess_1.ChainedProcess(new createSysInfoProcess_1.CreateSysInfoProcess(this.data, process.source), process, types_6.eProcessWeight.medium, process.processMessage, "", false);
        }
        let result = await this.runProcess(Session.withDialog(process, common_4.eAutoClosing.success));
        if (result.success) {
            await openExternal_1.openExternal.browse(zipFilePath);
        }
        return result;
    }
    async login() {
        let result = await dialogService_1.dialogService.showCustomDialog(types_8.eCustomDialog.login);
        if (result.resultType === types_8.eDialogResult.ok && result.resultObject) {
            await osService_1.osService.bringAppToFocus();
            let loginResponse = result.resultObject;
            if (!loginResponse.sessionData) {
                logger_1.logger.critical("Session::login login dialog closed successfully but credentials were not retrieved");
                throw new Error("Login Failed, This is an internal Central error");
            }
            this.saveDataOnLoginOrLogout(loginResponse.sessionData, loginResponse.persist, loginResponse.userDetails);
            let process = this.getRefreshProcess("User logged in", types_1.eGetProductsTypes.full);
            process = Session.withDialog(process, common_4.eAutoClosing.all);
            await this.runProcess(process);
            await this.showUserConsentDialogIfNeeded();
            await this.showPromotionPopups();
            tour_1.tourService.showWelcomeTourIfAppropriate();
            return true;
        }
        return false;
    }
    saveDataOnLoginOrLogout(sessionData, persist, userDetails) {
        this.data.update(sessionData);
        if (persist) {
            this.data.save();
        }
        this.userDetails = userDetails;
    }
    async logout() {
        let emptyDataSession = common_1.EMPTY_SESSION_DATA;
        try {
            emptyDataSession = await this.loginBehaviour.logout(this.data);
        }
        catch (e) {
            logger_1.logger.error("Session::logout error has occurred", types_4.CentralError.parse(e));
        }
        this.saveDataOnLoginOrLogout(emptyDataSession, true, null);
        await exports.session.refresh("User logged out");
        tour_1.tourService.stopTour();
        this.onLogout.notify();
        return this.data;
    }
    async loadStoredSessionData() {
        await this.data.loadStoredSession();
    }
    async restoreSession(showProcessDialog, installWle) {
        let processToRun = new sessionRestoreProcess_1.SessionRestoreProcess(this.data, this.loginBehaviour);
        let startupPermissionFixer = new startupPermissionFixer_1.StartupPermissionFixer(this.data, types_6.eCentralProcessSource.restoreSession);
        let wleInstaller = new installWle_1.InstallWle(this.data, types_6.eCentralProcessSource.installOrUpdateWle, [new showstoppersValidator_1.ShowstoppersValidator()]);
        let splashProcess;
        processToRun = this.chainRefreshProcess(processToRun, types_6.eProcessWeight.light, types_1.eGetProductsTypes.full);
        if (installWle) {
            processToRun = new chainedProcess_1.ChainedProcess(wleInstaller, processToRun, types_6.eProcessWeight.light, processToRun.processMessage, "", false);
        }
        if (await startupPermissionFixer.shouldRun()) {
            processToRun = new chainedProcess_1.ChainedProcess(startupPermissionFixer, processToRun, types_6.eProcessWeight.medium, startupPermissionFixer.processMessage, "", false);
        }
        splashProcess = new splashProcess_1.SplashProcess(processToRun);
        if (showProcessDialog) {
            splashProcess = Session.withDialog(splashProcess, common_4.eAutoClosing.all);
        }
        return await this.runProcess(splashProcess);
    }
    async loadUserDetails() {
        this.userDetails = await this.userDetailsBehaviour.getUserDetails(this.data);
        if (!this.userDetails.username || !this.userDetails.email) {
            return (0, promiseFactory_1.reject)(types_4.CentralError.parse({ Message: [], Type: common_1.SESSION_INVALID_EXCEPTION }));
        }
        return this.userDetails;
    }
    async install(installOptions) {
        let validators = [
            new rosettaSupportValidatorWithDialog_1.RosettaSupportValidatorWithDialog(installOptions.products),
            new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog(),
            new sourceTargetValidator_1.SourceTargetValidator(installOptions.source, installOptions.target),
            new freeSpaceValidator_1.FreeSpaceValidator(installOptions.target)
        ];
        let process = this.onlineInstallHelper(installOptions, validators, this.data);
        let refreshRequestType = installOptions.licenses.length > 0 ? types_1.eGetProductsTypes.full : types_1.eGetProductsTypes.binaries;
        let resultPromise = await this.runProcess(Session.withDialog(this.chainRefreshProcess(process, types_6.eProcessWeight.heavy, refreshRequestType), common_4.eAutoClosing.none));
        if (installOptions.shouldActivateLicenses && resultPromise.description === common_1.SESSION_APPLICATION_EXCEPTION) {
            await this.refresh("license already activated or another exception", types_1.eGetProductsTypes.licenses);
        }
        this.onExternalRequestComplete.notify(true);
        return resultPromise;
    }
    async createRemoteAction(productsToInstall, selectedLicenses, activate, remoteExecutionOptions) {
        let link = '';
        let products = Session.getInstallProducts(productsToInstall, selectedLicenses, []);
        let versionIDs = products.map((p) => p.versionID).join(",");
        let licenseIDs = selectedLicenses.map((l) => l.licenseInfo.id).join(",");
        let loginToken = await this.loginBehaviour.shareToken(this.currentTimeToken);
        let res = { success: false, duration: 0, title: "Copy to clipboard", description: "" };
        let action = productsToInstall.length > 0 ? types_1.eRemoteAction.install : types_1.eRemoteAction.moveLicenses;
        let type;
        if (action === types_1.eRemoteAction.install) {
            type = copyInstallationLink_1.eInstallationLinkType.install;
        }
        else if (action === types_1.eRemoteAction.moveLicenses) {
            type = (activate) ? copyInstallationLink_1.eInstallationLinkType.activate : copyInstallationLink_1.eInstallationLinkType.deactivate;
        }
        if (loginToken) {
            link = `waves-central://${action}?versionID=${versionIDs}&activate=${activate}&loginToken=${loginToken}&licenseID=${licenseIDs}&
			userGuid=${exports.session.currentUserGuid}&rememberMe=false&closeCentral=true&autoClose=${remoteExecutionOptions.executeRemote}
			&execute=${remoteExecutionOptions.executeRemote}&samples=${remoteExecutionOptions.sampleOptions}
			&deviceName=${remoteExecutionOptions.targetDeviceName}`
                .replace(/\s{2,}/g, "");
            await navigator.clipboard.writeText(link);
            await dialogService_1.dialogService.showCustomDialog(types_8.eCustomDialog.getLink, { link: link, type: type });
            res = { ...res, success: true };
        }
        return res;
    }
    async remoteActivation(processSource, config, url, loginStatus) {
        let result = { success: false, duration: 0, title: "", description: "" };
        let process;
        let licenses = [];
        let products = this.products.filter(p => p.availability !== types_3.eAvailability.internal);
        if (config.autoStart) {
            let licensesToActivate = new Set(config.licenses);
            for (let product of products) {
                let license = product.licenses.find(l => licensesToActivate.has(l.id));
                if (license) {
                    licenses.push({ product: product, licenseInfo: license });
                }
            }
            let targetDevice = config.activate ? this.mainDevice : common_1.CLOUD_DEVICE;
            let licensesNotFound = licenses.filter(l => this.getDeviceById(l.licenseInfo.deviceID)?.type !== types_7.eDeviceType.computer);
            let allLicensesFound = config.activate || licensesToActivate.size === licenses.length && licensesNotFound.length === 0;
            if (!allLicensesFound) {
                !allLicensesFound && logger_1.logger.error(`Session::remoteActivation not all licenses found for deactivation on device with ID "${licenses[0].licenseInfo.deviceID}, did not find ${licensesNotFound.map(l => `"${l.product.name}"`).join(', ')}`);
                await dialogService_1.dialogService.showOKDialog(translation_1.translation.DEVICES__REMOTE_DEACTIVATION_DEVICE_NOT_FOUND_TITLE, translation_1.translation.DEVICES__REMOTE_DEACTIVATION_DEVICE_NOT_FOUND_TEXT, true);
                await osService_1.osService.closeApp(false);
                return result;
            }
            process = new moveLicenses_1.MoveLicenses(this.data, types_6.eCentralProcessSource.manageLicenses, targetDevice, licenses, true);
            let shouldSwitch = (!!config.loginToken && config.userGuid !== this.currentUserGuid);
            return await this.finalizeRemoteAction(config, process, shouldSwitch, processSource);
        }
        else {
            let externalRequestInfo = { licenses: config.licenses, loginChange: !!loginStatus.loginChange };
            await (0, utils_1.sleep)(DUMMY_PROCESS_WAIT_MS);
            if (config.activate) {
                this.onExternalActivationRequest.notify(externalRequestInfo);
            }
            else {
                this.onExternalDeactivationRequest.notify(externalRequestInfo);
            }
            await this.finalizeUserRemoteAction(config);
            result = { ...result, success: true };
            return result;
        }
    }
    async remoteInstallation(processSource, config, url, loginStatus) {
        let result = { success: false, duration: 0, title: "", description: "" };
        let productsAndLicenses;
        try {
            productsAndLicenses = await this.extractProductsFromInstallConfiguration(config);
        }
        catch (e) {
            let centralError = types_4.CentralError.parse(e);
            logger_1.logger.warn(`remoteInstallation::  failed to parse request ${centralError.message} URL[${url}]`);
            await dialogService_1.dialogService.showCustomDialog(types_8.eCustomDialog.invalidExternalCommand, { errorCode: types_1.eExternalProcessRequestStatus.invalidRequest });
            return result;
        }
        let isOSSupported = await (new unsupportedOSValidator_1.UnsupportedOSValidator(productsAndLicenses.products)).validate();
        let process;
        await osService_1.osService.bringAppToFocus();
        if (config.autoStart && isOSSupported.status === types_6.eValidationStatus.success) {
            let refreshRequestType = config.activate || config.licenses.length > 0 ? types_1.eGetProductsTypes.full : types_1.eGetProductsTypes.binaries;
            let targetDevice = exports.session.mainDevice || common_1.DUMMY_DEVICE;
            let source = common_1.CLOUD_DEVICE;
            let validators = [];
            if (config.closeDAWs) {
                validators.push(new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog());
            }
            validators.push(new sourceTargetValidator_1.SourceTargetValidator(source, targetDevice), new freeSpaceValidator_1.FreeSpaceValidator(targetDevice), new requireVMValidatorWithDialog_1.RequireVMValidatorWithDialog(productsAndLicenses.products));
            if (config.sampleLibrariesSelected !== types_12.eSampleLibraryOptions.none) {
                for (let product of productsAndLicenses.products) {
                    for (let rp of product.relatedProducts) {
                        if ((0, common_2.isRelatedProductSelectedByOptions)(rp, config.sampleLibrariesSelected)) {
                            productsAndLicenses.products.push((0, common_2.relatedProductTODummyProduct)(product, rp));
                        }
                    }
                }
            }
            let installProcess = this.onlineInstallHelper({
                processSource: processSource, products: productsAndLicenses.products, licenses: productsAndLicenses.licenses,
                shouldActivateLicenses: config.activate,
                source: source, target: targetDevice
            }, validators, this.createSessionDataProxy());
            process = this.chainRefreshProcess(installProcess, types_6.eProcessWeight.heavy, refreshRequestType);
            let shouldSwitch = !!((config.activate || productsAndLicenses.licenses.length > 0) || (config.loginToken && config.userGuid !== this.currentUserGuid));
            return await this.finalizeRemoteAction(config, process, shouldSwitch, processSource);
        }
        else {
            await (0, utils_1.sleep)(DUMMY_PROCESS_WAIT_MS);
            this.onExternalInstallationRequest.notify({
                productsAndLicenses,
                loginChange: !!loginStatus.loginChange
            });
            await this.finalizeUserRemoteAction(config);
            result = { ...result, success: true };
            return result;
        }
    }
    async specifiedProductsInstallation(productsAndLicenses) {
        let result = { success: false, duration: 0, title: "", description: "" };
        await osService_1.osService.bringAppToFocus();
        await (0, utils_1.sleep)(DUMMY_PROCESS_WAIT_MS);
        this.onExternalInstallationRequest.notify({
            productsAndLicenses,
            loginChange: false
        });
        result = { ...result, success: true };
        return result;
    }
    async finalizeRemoteAction(config, process, shouldSwitchAccount, processSource) {
        if (shouldSwitchAccount) {
            process = new sessionRunProcessWithLoginToken_1.SessionRunProcessWithLoginToken(this.createSessionDataProxy(), process, config.loginToken, this.loginBehaviour, (sd, ud) => this.switchAccountIfNeeded(sd, ud, processSource));
        }
        await (0, utils_1.sleep)(common_6.RENDER_DEBOUNCE_MS);
        if (config.targetDeviceName !== "") {
            await this.renameDevice(this.mainDevice.id, this.mainDevice.type, config.targetDeviceName);
        }
        logger_1.logger.log(`remoteInstallation::  running process ${process.source} `);
        let res = await this.runProcess(Session.withDialog(process, (config.autoClose) ? common_4.eAutoClosing.success : common_4.eAutoClosing.none, config.autoClose));
        if (config.closeCentral) {
            await osService_1.osService.closeApp(false);
        }
        return res;
    }
    async finalizeUserRemoteAction(config) {
        this.onExternalRequestComplete.notify(false);
        let subscribeId;
        let installFinished = new Promise((resolve) => subscribeId = this.onExternalRequestComplete.subscribe(resolve));
        installFinished.then(async (proceed) => {
            subscribeId && this.onExternalRequestComplete.unsubscribeByID(subscribeId);
            if (proceed) {
                if (config.targetDeviceName !== "") {
                    await this.renameDevice(this.mainDevice.id, this.mainDevice.type, config.targetDeviceName);
                }
                if (config.closeCentral) {
                    await osService_1.osService.closeApp(false);
                }
            }
        });
    }
    async runActionFromConfig(processSource, url, config, actionCallback) {
        let result = { success: false, duration: 0, title: "", description: "" };
        let loginRefreshStatusInfo = await this.loginOrRefreshFromConfig(config);
        if (loginRefreshStatusInfo.status !== types_1.eExternalProcessRequestStatus.success) {
            if (loginRefreshStatusInfo.status === types_1.eExternalProcessRequestStatus.anotherProcessRunning) {
                logger_1.logger.warn(`runActionFromConfig remote request cancelled, another process is already running, URL[${url}]`);
                return result;
            }
            await dialogService_1.dialogService.showCustomDialog(types_8.eCustomDialog.invalidExternalCommand, { errorInfo: loginRefreshStatusInfo });
            logger_1.logger.warn(`runActionFromConfig login failed [${loginRefreshStatusInfo.status}], URL[${url}]`);
            return result;
        }
        await this.showUserConsentDialogIfNeeded();
        return await actionCallback(processSource, config, url, loginRefreshStatusInfo);
    }
    onlineInstallHelper(installOptions, validators, sessionData) {
        let installation;
        let products = Session.getInstallProducts(installOptions.products, installOptions.licenses, installOptions.versionsToUpdate || []);
        let eventName;
        if (installOptions.shouldActivateLicenses && installOptions.licenses.length > 0) {
            installation = new installAndActivate_1.InstallAndActivate(sessionData, installOptions.processSource, products, installOptions.source, installOptions.target, validators, installOptions.instrumentDataFolder || userSettings_1.userSettings.installation.instrumentsDataFolder, installOptions.createShortcuts ?? userSettings_1.userSettings.installation.createShortcuts, installOptions.licenses, (0, common_1.shouldClearDawCacheAfterLicenseProcess)(this.products, installOptions.licenses));
            if (userSettings_1.userSettings.advancedMode.runVersionManagerAutomatically && this.doSelectedProductsNeedVersionOrganizer(installOptions.licenses)) {
                installation = Session.withVersionOrganizer(installation, types_6.eProcessWeight.heavy);
            }
            eventName = types_13.eAnalyticsEvents.installAndActivate;
        }
        else {
            installation = new onlineInstallation_1.OnlineInstallation(sessionData, installOptions.processSource, products, installOptions.source, installOptions.target, validators, installOptions.instrumentDataFolder || userSettings_1.userSettings.installation.instrumentsDataFolder, installOptions.createShortcuts ?? userSettings_1.userSettings.installation.createShortcuts);
            eventName = types_13.eAnalyticsEvents.onlineInstall;
        }
        installation = this.chainShutdownWlsAfterInstall(installation);
        let events = {
            ga: [{
                    eventName: eventName,
                    parameters: {
                        "products": products.map(p => `${p.name}-V${p.version.major}`).join(",")
                    }
                }]
        };
        return this.chainPermissionFixerIfNeeded(new processWithRetry_1.ProcessWithRetry(new processWithAnalyticsEvent_1.ProcessWithAnalyticsEvent(installation, events)));
    }
    async offlineInstall(installSource, selectedProducts, source, target, instrumentDataFolder, createShortcuts, installEngineType) {
        let products = selectedProducts.map(product => {
            return {
                name: product.name,
                version: product.serverVersion.licenseVersion,
                repositoryKey: product.repositoryKey,
                guids: product.getGuids(),
                versionID: product.serverVersion.versionID || 0,
                isLegacy: product.isLegacy,
                productID: product.keys.productID || 0,
                typeLessProductID: product.keys.typeLessProductID || 0,
                imageFileName: product.imageFileName,
                isBundle: product.isBundle,
                sbsTierType: product.sbsTierType,
                isApplication: product.isApplication,
                isSGApplication: product.isSGApplication,
                isSGDriver: product.isSGDriver,
                relatedProducts: product.relatedProducts,
                installInfo: product.installInfo,
                isSampleLibrary: product.isSampleLibrary,
                isRosettaRequired: product.isRosettaRequired,
                isVmRequired: !!product.isVmRequired,
                isAioRequired: !!product.isAioRequired,
                isAioAllowed: !!product.isAioAllowed,
                isVenueAllowed: !!product.isVenueAllowed
            };
        });
        let validators = [
            new rosettaSupportValidatorWithDialog_1.RosettaSupportValidatorWithDialog(selectedProducts),
            new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog(),
            new sourceTargetValidator_1.SourceTargetValidator(source, target),
            new freeSpaceValidator_1.FreeSpaceValidator(target)
        ];
        let installation = new offlineInstallation_1.OfflineInstallation(this.data, installSource, products, source, target, validators, instrumentDataFolder, createShortcuts, installEngineType);
        let installOptions = {
            products: selectedProducts,
            processSource: types_6.eCentralProcessSource.installFromPath,
            licenses: [],
            shouldActivateLicenses: false,
            source: source, target: target,
            instrumentDataFolder: instrumentDataFolder,
            createShortcuts: createShortcuts, versionsToUpdate: []
        };
        installation = this.chainShutdownWlsAfterInstall(this.addUninstallSGDriverIfNeeded(installation, installOptions));
        let retryInstallation = this.chainPermissionFixerIfNeeded(new processWithRetry_1.ProcessWithRetry(installation));
        return await this.runProcess(Session.withDialog(this.chainRefreshProcess(retryInstallation, types_6.eProcessWeight.heavy, types_1.eGetProductsTypes.binaries), common_4.eAutoClosing.none));
    }
    addUninstallSGDriverIfNeeded(installation, installOptions) {
        if (installOptions.products.some(pr => pr.isSGDriver)) {
            let alreadyInstalledProducts = exports.session.products.filter(pr => pr.isSGDriver && pr.isInstalled && !installOptions.products.some(ipr => ipr.name === pr.name && ipr.majorVersion === pr.majorVersion));
            if (alreadyInstalledProducts.length > 0) {
                let device = this.mainDevice;
                let productsToUninstall = alreadyInstalledProducts.map(product => {
                    return {
                        name: product.name,
                        repositoryKey: product.repositoryKey,
                        guids: product.getGuids(),
                        versionID: product.serverVersion.versionID || 0,
                        version: new types_9.Version(product.majorVersion, 0, 0, 0),
                        isLegacy: product.isLegacy,
                        isSampleLibrary: product.isSampleLibrary
                    };
                });
                let uninstall = new uninstall_1.Uninstall(this.data, types_6.eCentralProcessSource.uninstall, productsToUninstall, device, device, [new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog()], userSettings_1.userSettings.installation.instrumentsDataFolder);
                return new chainedProcess_1.ChainedProcess(uninstall, installation, types_6.eProcessWeight.light, installation.processMessage, "", true, true);
            }
        }
        return installation;
    }
    async repair(installSource, productsToRepair) {
        let source = common_1.CLOUD_DEVICE;
        let target = this.mainDevice;
        let areSamplesInstalled = this.products.some(p => p.isSampleLibrary && p.isInstalled &&
            this.products.some(pr => pr.isInstalled && pr.relatedProducts.some(rp => rp.relatedProductID === p.keys.productID)));
        let process;
        let validators = [
            new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog(),
            new sourceTargetValidator_1.SourceTargetValidator(source, target),
            new freeSpaceValidator_1.FreeSpaceValidator(target)
        ];
        if (areSamplesInstalled) {
            let productsWithMetaData = new onlineSubscriptionReadyProductsCollection_1.OnlineSubscriptionReadyProductsCollection(false);
            productsWithMetaData.update(this.products);
            let products = productsToRepair.flatMap(product => productsWithMetaData.getInstalled().filter(p => (p.availability === types_3.eAvailability.external || p.isSampleLibrary) && p.repositoryKey === product.repositoryKey));
            products = Object.values(products.reduce((acc, prod) => {
                const nameMatch = acc[prod.name];
                if (!nameMatch || prod.repositoryKey > nameMatch.repositoryKey || !prod.isSampleLibrary) {
                    acc[prod.name] = prod;
                }
                return acc;
            }, {}));
            process = this.chainShutdownWlsAfterInstall(new onlineInstallation_1.OnlineInstallation(this.data, installSource, Session.getInstallProducts(products, [], []), source, target, validators, userSettings_1.userSettings.installation.instrumentsDataFolder, userSettings_1.userSettings.installation.createShortcuts));
        }
        else {
            let products = productsToRepair.map(product => {
                return {
                    name: product.name,
                    repositoryKey: product.repositoryKey,
                    guids: product.getGuids(),
                    versionID: product.serverVersion.versionID || 0,
                    version: new types_9.Version(product.majorVersion, 0, 0, 0),
                    isLegacy: product.isLegacy,
                    isSampleLibrary: product.isSampleLibrary
                };
            });
            process = this.chainShutdownWlsAfterInstall(new repair_1.Repair(this.data, installSource, products, source, target, validators, userSettings_1.userSettings.installation.instrumentsDataFolder, userSettings_1.userSettings.installation.createShortcuts));
        }
        return await this.runProcess(Session.withDialog(this.chainRefreshProcess(this.chainPermissionFixerIfNeeded(process), types_6.eProcessWeight.heavy, types_1.eGetProductsTypes.binaries), common_4.eAutoClosing.none));
    }
    async runVersionOrganizer() {
        let process = new versionOrganizer_1.VersionOrganizer(this.data, types_6.eCentralProcessSource.versionOrganizer, [new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog()]);
        let retryProc = this.chainPermissionFixerIfNeeded(new processWithRetry_1.ProcessWithRetry(process));
        return await this.runProcess(Session.withDialog(this.chainRefreshProcess(retryProc, types_6.eProcessWeight.heavy, types_1.eGetProductsTypes.full), common_4.eAutoClosing.none));
    }
    async runPermissionFixer() {
        let process = new permissionFixer_1.PermissionFixer(this.data, types_6.eCentralProcessSource.permissionFixer, [new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog()]);
        return await this.runProcess(Session.withDialog(process, common_4.eAutoClosing.none));
    }
    async runDiagnosisReport() {
        let process = new diagnosisReportProcess_1.DiagnosisReportProcess(this.data, types_6.eCentralProcessSource.stabilityReport);
        return await this.runProcess(Session.withDialog(process, common_4.eAutoClosing.success));
    }
    async updateUserDetails(newUserDetails) {
        await this.userDetailsBehaviour.updateUserDetails(this.data, newUserDetails);
        let reSyncLicenseProc = this.getRefreshProcess("update user details", types_1.eGetProductsTypes.licenses);
        let dialogProc = new processWithDialog_1.ProcessWithDialog(reSyncLicenseProc, common_4.eAutoClosing.success);
        await this.runProcess(dialogProc);
    }
    async uninstall(productsToUnInstall, origin = types_1.eUninstallOrigin.unspecified, settingsPluginRepositoryKeys = [], clearDawCache, licenses, targetDevice) {
        let device = this.mainDevice;
        let individuallyUninstalledProducts = origin === types_1.eUninstallOrigin.onlineProducts
            ? this.getIndividualUninstalledProducts(productsToUnInstall)
            : [];
        let products = productsToUnInstall.map(product => {
            return {
                name: product.name,
                repositoryKey: product.repositoryKey,
                guids: product.getGuids(),
                versionID: product.serverVersion.versionID || 0,
                version: new types_9.Version(product.majorVersion, 0, 0, 0),
                isLegacy: product.isLegacy,
                isSampleLibrary: product.isSampleLibrary
            };
        });
        let uninstallProcess = new uninstall_1.Uninstall(this.data, types_6.eCentralProcessSource.uninstall, products, device, device, [new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog()], userSettings_1.userSettings.installation.instrumentsDataFolder, !!clearDawCache);
        uninstallProcess.onDone.subscribe(result => {
            if (!result.success) {
                return;
            }
            if (origin === types_1.eUninstallOrigin.onlineProducts) {
                uninstalledProductsStore_1.uninstalledProductsStore.add(individuallyUninstalledProducts);
            }
            else if (origin === types_1.eUninstallOrigin.settings) {
                settingsPluginRepositoryKeys.forEach(repositoryKey => uninstalledProductsStore_1.uninstalledProductsStore.removeRepository(repositoryKey));
            }
        }, { once: true });
        let process = uninstallProcess;
        let refreshRequestType = types_1.eGetProductsTypes.binaries;
        if (licenses && targetDevice) {
            let moveLicenses = new moveLicenses_1.MoveLicenses(this.data, types_6.eCentralProcessSource.uninstall, targetDevice, licenses);
            process = new chainedProcess_1.ChainedProcess(process, moveLicenses, types_6.eProcessWeight.heavy, translation_1.translation.PROGRESS__UNINSTALLING_TITLE, "", false);
            refreshRequestType = types_1.eGetProductsTypes.full;
        }
        return await this.runProcess(Session.withDialog(this.chainRefreshProcess(this.chainPermissionFixerIfNeeded(process), types_6.eProcessWeight.heavy, refreshRequestType), common_4.eAutoClosing.none));
    }
    async moveLicenses(licenses, targetDevice) {
        let moveLicenses = new moveLicenses_1.MoveLicenses(this.data, types_6.eCentralProcessSource.manageLicenses, targetDevice, licenses, (0, common_1.shouldClearDawCacheAfterLicenseProcess)(this.products, licenses));
        let secondsProcessWeight = types_6.eProcessWeight.light;
        if (userSettings_1.userSettings.advancedMode.runVersionManagerAutomatically && this.doSelectedProductsNeedVersionOrganizer(licenses)) {
            secondsProcessWeight = types_6.eProcessWeight.heavy;
            moveLicenses = Session.withVersionOrganizer(moveLicenses, types_6.eProcessWeight.light);
        }
        let events = {
            ga: [{
                    eventName: types_13.eAnalyticsEvents.moveLicenses,
                    parameters: {
                        "products": licenses.map(lic => `${lic.product.name} V${lic.product.majorVersion}-license ${lic.licenseInfo.serialNumber}`).join(","),
                        "device": `${targetDevice.id} - ${targetDevice.name}`,
                    }
                }],
            braze: [(0, brazeLicensingEvent_1.createBrazeLicensingEvent)(licenses, targetDevice)]
        };
        let returnPromise = await this.runProcess(Session.withDialog(this.chainRefreshProcess(new processWithAnalyticsEvent_1.ProcessWithAnalyticsEvent(moveLicenses, events), secondsProcessWeight, types_1.eGetProductsTypes.licenses), common_4.eAutoClosing.none));
        if (returnPromise.description === common_1.SESSION_APPLICATION_EXCEPTION) {
            await this.refresh("license already activated or another exception", types_1.eGetProductsTypes.licenses);
        }
        this.onExternalRequestComplete.notify(true);
        return returnPromise;
    }
    recoverLicenses(licenses, targetDevice) {
        let recoverLicenseProcess = new recoverLicenses_1.RecoverLicenses(this.data, types_6.eCentralProcessSource.recoverLicenses, targetDevice, licenses, (0, common_1.shouldClearDawCacheAfterLicenseProcess)(this.products, licenses));
        if (targetDevice.type !== types_7.eDeviceType.cloud && userSettings_1.userSettings.advancedMode.runVersionManagerAutomatically && this.doSelectedProductsNeedVersionOrganizer(licenses)) {
            recoverLicenseProcess = Session.withVersionOrganizer(recoverLicenseProcess, types_6.eProcessWeight.light);
        }
        let events = {
            braze: [(0, brazeLicensingEvent_1.createBrazeLicensingEvent)(licenses, targetDevice)]
        };
        return this.runProcess(Session.withDialog(this.chainRefreshProcess(new processWithAnalyticsEvent_1.ProcessWithAnalyticsEvent(recoverLicenseProcess, events), types_6.eProcessWeight.light, types_1.eGetProductsTypes.licenses), common_4.eAutoClosing.none));
    }
    renameDevice(deviceID, deviceType, nickName) {
        return devicesService_1.devicesService.renameDevice(deviceID, deviceType, nickName, this.data);
    }
    async createInstaller(productsToInstall, source, target, activate, targetOS, title, targetFolder) {
        let installation;
        let validators = [
            new sourceTargetValidator_1.SourceTargetValidator(source, target),
            new freeSpaceValidator_1.FreeSpaceValidator(target),
            new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog()
        ];
        installation = new createInstaller_1.CreateInstaller(this.data, types_6.eCentralProcessSource.createInstaller, Session.getInstallProductsForCreateInstaller(productsToInstall), source, target, validators, targetOS, title, targetFolder);
        return await this.runProcess(Session.withDialog(exports.session.chainPermissionFixerIfNeeded(installation), common_4.eAutoClosing.none));
    }
    async runAnalyticsEvent(events) {
        return await analyticsService_1.analyticsService.collect(events, this.data);
    }
    getProductCollection() {
        return this.products;
    }
    getBundleContent(versionID) {
        return bundleContentStore_1.bundleContentStore.getBundleContent(this.data, versionID);
    }
    hasLegacyLicenses() {
        return this.data.loggedIn && this.products.length > 0 &&
            this.products.some(p => p.isLegacy && p.licenses.some(l => l.userGuid === this.data.userGuid));
    }
    getSubscriptionProducts() {
        return (0, common_1.getSubscriptionProductsFromCollection)(this.products);
    }
    hasNonSubscriptionProducts() {
        return this.data.loggedIn && this.products.some(p => [types_10.eSubscriptionTier.partial, types_10.eSubscriptionTier.full].includes(p.sbsTierType) && p.licenses.some(l => l.userGuid === this.data.userGuid));
    }
    hasApplications() {
        return this.data.loggedIn && this.products.some(p => p.isApplication && p.licenses.some(l => l.userGuid === this.data.userGuid));
    }
    get metadata() {
        return this.sessionMetadata;
    }
    getRefreshProcess(reason, requestType, loginChange) {
        return new sessionRefreshProcess_1.SessionRefreshProcess(this.createSessionDataProxy(), types_6.eCentralProcessSource.refresh, requestType, reason, this.getProductsBehaviour, loginChange);
    }
    refreshDeviceNickNames(licenseFiles) {
        let nickNameCache = new Map(devicesService_1.devicesService.physicalDevices.map(d => [d.id, d.name]));
        for (let lf of licenseFiles) {
            if (lf.userGuid === this.currentUserGuid) {
                nickNameCache.set(lf.deviceID, lf.deviceName);
            }
        }
        devicesService_1.devicesService.setDeviceNicknames(nickNameCache);
    }
    revertDeviceNickNames() {
        logger_1.logger.critical(`${this.constructor.name}::revertDeviceNickNames called, ${devicesService_1.devicesService.physicalDevices.length} devices found`);
        devicesService_1.devicesService.physicalDevices.forEach((device) => this.renameDevice(device.id, device.type, device.name));
    }
    updateSessionMetadata() {
        let subscriptionTier = this.getSubscriptionTier();
        if (this.currentlyLoggedIn) {
            this.sessionMetadata = {
                subscriptionTier: subscriptionTier,
                hasNotActivated: this.hasUnactivatedLicenses(),
                hasActivated: this.products.some(p => p.licenses.some(l => l.userGuid === this.currentUserGuid && l.deviceID !== common_1.CLOUD_DEVICE.id && devicesService_1.devicesService.isDeviceConnected(l.deviceID))),
                hasDisconnected: this.products.some(p => p.licenses.some(l => l.userGuid === this.currentUserGuid && l.deviceID !== common_1.CLOUD_DEVICE.id && !devicesService_1.devicesService.isDeviceConnected(l.deviceID))),
                newUser: this.isNewUser(),
                hasUpdates: this.hasUpdates()
            };
        }
        else {
            this.sessionMetadata = {
                subscriptionTier: subscriptionTier,
                hasNotActivated: false,
                hasActivated: false,
                hasDisconnected: false,
                newUser: false,
                hasUpdates: false
            };
        }
    }
    getSubscriptionTier() {
        let result = types_10.eSubscriptionTier.none;
        if (!this.data.loggedIn) {
            return result;
        }
        let sbsProducts = this.getSubscriptionProducts();
        if (sbsProducts.length === 0) {
            return result;
        }
        for (let p of sbsProducts) {
            if (!p.isLicensedForUser(this.data.userGuid)) {
                continue;
            }
            if (p.sbsTierType === types_10.eSubscriptionTier.full) {
                return types_10.eSubscriptionTier.full;
            }
            else if (p.sbsTierType === types_10.eSubscriptionTier.partial) {
                result = types_10.eSubscriptionTier.partial;
            }
        }
        return result;
    }
    hasUpdates() {
        let products = this.getProductCollection();
        let productsWithMetaData = new onlineSubscriptionReadyProductsCollection_1.OnlineSubscriptionReadyProductsCollection(false);
        productsWithMetaData.update(products);
        return productsWithMetaData.hasUpdates();
    }
    static withDialog(innerProcess, autoClosing, closeAfterCancel) {
        return new processWithDialog_1.ProcessWithDialog(innerProcess, autoClosing, closeAfterCancel);
    }
    static withVersionOrganizer(innerProcess, firstProcessWeight) {
        let versionOrganizer = new versionOrganizer_1.VersionOrganizer(innerProcess.sessionData, innerProcess.source, [new showstoppersValidatorWithDialog_1.ShowstoppersValidatorWithDialog()]);
        return new chainedProcess_1.ChainedProcess(innerProcess, versionOrganizer, firstProcessWeight, innerProcess.processMessage || innerProcess.successMessage, translation_1.translation.ACTIVATION__THIS_MAY_TAKE_A_FEW_MINUTES_MESSAGE, true);
    }
    async runProcess(process) {
        let sessionInvalid = false;
        try {
            this.onProcessStatusChanged.notify(types_2.eProgressStatus.running);
            let result = await process.perform();
            if (!result.success && result.description === common_1.SESSION_INVALID_EXCEPTION) {
                sessionInvalid = true;
            }
            return result;
        }
        catch (e) {
            if (e?.message === common_1.SESSION_INVALID_EXCEPTION) {
                sessionInvalid = true;
            }
            throw e;
        }
        finally {
            this.onProcessStatusChanged.notify(null);
            if (sessionInvalid) {
                setTimeout(() => this.logout(), 50);
            }
        }
    }
    chainRefreshProcess(innerProcess, processWeight, requestType) {
        return new chainedProcess_1.ChainedProcess(innerProcess, this.getRefreshProcess(types_6.eCentralProcessSource[innerProcess.source], requestType), processWeight, translation_1.translation.PROGRESS__SYNCING_TITLE, translation_1.translation.PROGRESS__REFRESH_AFTER_PROCESS__STARTING_DESCRIPTION, true);
    }
    getIndividualUninstalledProducts(productsToUninstall) {
        let selectedGuids = new Set(productsToUninstall.flatMap(product => product.getGuids().map(guid => guid.toLowerCase())));
        let individualProducts = this.products.filter(product => !product.isBundle && product.isInstalled &&
            product.getGuids().some(guid => selectedGuids.has(guid.toLowerCase())));
        return individualProducts.length > 0
            ? individualProducts
            : productsToUninstall.filter(product => !product.isBundle);
    }
    chainPermissionFixerIfNeeded(innerProcess) {
        let result = innerProcess;
        if (userSettings_1.userSettings.permissionFixer.lastRunVersion < centralSettings_1.centralSettings.permissionFixerVersion) {
            result = new chainedProcess_1.ChainedProcess(innerProcess, new permissionFixer_1.PermissionFixer(this.data, types_6.eCentralProcessSource.permissionFixer, []), types_6.eProcessWeight.light, innerProcess.processMessage, innerProcess.processMessage, false);
        }
        return result;
    }
    chainUnloadRunningProcesses(innerProcess) {
        return new chainedProcess_1.ChainedProcess(new unloadRunningProcesses_1.UnloadRunningProcesses(innerProcess.sessionData, innerProcess.source, []), innerProcess, types_6.eProcessWeight.tiny, innerProcess.processMessage, innerProcess.processMessage, false, true);
    }
    chainShutdownWlsAfterInstall(innerProcess) {
        return new chainedProcess_1.ChainedProcess(innerProcess, new shutdownWls_1.ShutdownWls(innerProcess.sessionData, innerProcess.source, []), types_6.eProcessWeight.heavy, translation_1.translation.PROGRESS__SHUTDOWN_WLS__EXECUTION_TITLE, translation_1.translation.PROGRESS__SHUTDOWN_WLS__EXECUTION_TITLE, true);
    }
    static getInstallProducts(productsToInstall, licensesToActivate, versionsToUpdate) {
        let result = [];
        let requestedLicenseIDs = new Set(licensesToActivate.map(l => l.licenseInfo.id));
        for (let product of productsToInstall) {
            if (product.availability === types_3.eAvailability.internal) {
                continue;
            }
            let useLicense = product.licenses.find(l => requestedLicenseIDs.has(l.id));
            let versionID = 0;
            let version = null;
            if (useLicense) {
                versionID = useLicense.versionID;
                version = useLicense.licensedVersion || product.serverVersion.licenseVersion;
            }
            if (product.serverVersion.licenseVersion && product.serverVersion.versionID) {
                let serverVersion = product.serverVersion.licenseVersion;
                if (!version || (0, common_3.compareVersions)(version, serverVersion) <= 0) {
                    version = serverVersion;
                    versionID = product.serverVersion.versionID;
                }
            }
            if (!version && product.licenses.length > 0) {
                let licenseSortedByVersion = product.licenses.filter(l => l.versionID)
                    .sort((a, b) => (0, common_3.compareVersions)(b.licensedVersion, a.licensedVersion));
                if (licenseSortedByVersion.length > 0) {
                    useLicense = licenseSortedByVersion[0];
                    versionID = useLicense.versionID;
                    version = useLicense.licensedVersion || product.serverVersion.licenseVersion;
                    logger_1.logger.info("Session::getInstallProducts product", product.name, "has no server version, using version from latest license", useLicense.id);
                }
            }
            if (!version) {
                console.error(`Session::getInstallProducts product that was selected to install contains no keys ${product.name}`);
                continue;
            }
            result.push({
                name: product.name,
                repositoryKey: product.repositoryKey,
                guids: productGuidsStore_1.productGuidsStore.getGuidsByVersionID(versionID),
                versionID: versionID,
                version: version,
                isLegacy: product.isLegacy,
                isSampleLibrary: product.isSampleLibrary
            });
        }
        for (let v of versionsToUpdate) {
            result.push({
                name: translation_1.translation.PRODUCTS__SOFTWARE_OPTIONS__UPDATE,
                repositoryKey: v,
                guids: (0, lodash_1.castArray)(common_2.UpdateProducts.guids),
                version: new types_9.Version(v, 0, 0, 0),
                versionID: 0,
                isLegacy: false,
                isSampleLibrary: false
            });
        }
        return result;
    }
    static getInstallProductsForCreateInstaller(productsToInstall) {
        let result = [];
        for (let product of productsToInstall) {
            let versionID;
            let version;
            if (product.serverVersion.licenseVersion && product.serverVersion.versionID) {
                versionID = product.serverVersion.versionID;
                version = product.serverVersion.licenseVersion;
            }
            else if (product.licenses.length > 0) {
                let useLicense = product.licenses[0];
                versionID = useLicense.versionID;
                version = useLicense.licensedVersion || product.serverVersion.licenseVersion;
            }
            else {
                throw new Error(`Session::getInstallProductsForCreateInstaller product that was selected to install contains no keys ${product.name}`);
            }
            result.push({
                name: product.name,
                repositoryKey: product.repositoryKey,
                guids: productGuidsStore_1.productGuidsStore.getGuidsByVersionID(versionID),
                versionID: versionID,
                version: version,
                isLegacy: product.isLegacy,
                productID: product.keys.productID || 0,
                typeLessProductID: product.keys.typeLessProductID || 0,
                imageFileName: product.imageFileName,
                isBundle: product.isBundle,
                sbsTierType: product.sbsTierType,
                isApplication: product.isApplication,
                isSGApplication: product.isSGApplication,
                isSGDriver: product.isSGDriver,
                relatedProducts: product.relatedProducts,
                installInfo: product.installInfo,
                isSampleLibrary: product.isSampleLibrary,
                isRosettaRequired: product.isRosettaRequired,
                isVmRequired: !!product.isVmRequired,
                isAioRequired: !!product.isAioRequired,
                isAioAllowed: !!product.isAioAllowed,
                isVenueAllowed: !!product.isVenueAllowed
            });
        }
        return result;
    }
    createSessionDataProxy() {
        return {
            get userGuid() {
                return exports.session.currentUserGuid;
            },
            get username() {
                return exports.session.currentUserName;
            },
            get timeToken() {
                return exports.session.currentTimeToken;
            },
            get loggedIn() {
                return exports.session.currentlyLoggedIn;
            },
            update(newData) {
                exports.session.data.update(newData);
            },
            save() {
                exports.session.data.save();
            }
        };
    }
    async extractProductsFromInstallConfiguration(config) {
        let versionIDsToInstall = new Set(config.install);
        let licensesToActivate = new Set(config.licenses);
        let cp = new onlineSubscriptionReadyProductsCollection_1.OnlineSubscriptionReadyProductsCollection(false);
        cp.update(this.products);
        let products = cp.getProducts({ ...(0, filters_1.getCustomInstallFilter)(), freeText: "" })
            .filter(p => p.metadata.availability !== types_3.eAvailability.internal);
        let productsToInstall = [];
        let highTierProduct = products.find(p => p.product.sbsTierType === types_10.eSubscriptionTier.full) ||
            products.find(p => p.product.sbsTierType === types_10.eSubscriptionTier.partial);
        if (versionIDsToInstall.size === 0 && licensesToActivate.size === 0) {
            logger_1.logger.warn(`${this.constructor.name}::extractProductsFromInstallConfiguration no products/licenses were requested, using ${highTierProduct?.product.name}`);
            let sbsVersionID = highTierProduct?.product.serverVersion?.versionID ?? 0;
            if (sbsVersionID) {
                versionIDsToInstall.add(sbsVersionID);
            }
            else {
                throw new Error("Invalid request");
            }
        }
        for (let product of products) {
            let matchedVersionID = 0;
            let matchedLicense = null;
            if (versionIDsToInstall.has(product.metadata.serverVersionID)) {
                matchedVersionID = product.metadata.serverVersionID;
            }
            if (matchedVersionID === 0 && product.metadata.licensesMetadata.length > 0) {
                matchedLicense = product.metadata.licensesMetadata.find(l => licensesToActivate.has(l.id)) ?? null;
                if (matchedLicense) {
                    matchedVersionID = matchedLicense.versionID ?? 0;
                }
            }
            if (matchedVersionID === 0 && product.metadata.additionalAvailableVersions.size > 0) {
                matchedVersionID = [...product.metadata.additionalAvailableVersions].find(aav => versionIDsToInstall.has(aav)) ?? 0;
            }
            if (matchedVersionID > 0) {
                let specificLicenseSelected = config.licenses.length > 0 && product.metadata.licensesMetadata.some(l => licensesToActivate.has(l.id));
                let activateLicenses = config.activate && !specificLicenseSelected;
                cp.toggleProductSelection(product, activateLicenses, true);
                versionIDsToInstall.delete(matchedVersionID);
                if (specificLicenseSelected) {
                    let license = product.metadata.licensesMetadata.find(l => licensesToActivate.has(l.id));
                    if (!license) {
                        logger_1.logger.warn(`${this.constructor.name}::extractProductsFromInstallConfiguration skipping activation of a license... this is likely an internal mismatch`);
                    }
                    else if (license?.deviceID === common_1.CLOUD_DEVICE.id) {
                        cp.toggleLicenseSelection(product, license);
                        licensesToActivate.delete(license.versionID);
                    }
                    else {
                        logger_1.logger.warn(`${this.constructor.name}::extractProductsFromInstallConfiguration skipping activation of a license [${license?.id}] as it's already activated`);
                    }
                }
            }
        }
        if (versionIDsToInstall.size > 0) {
            logger_1.logger.warn(`${this.constructor.name}::extractProductsFromInstallConfiguration requested unknown versions to install`, ...versionIDsToInstall);
        }
        productsToInstall.push(...cp.getSelected().map(sp => sp.product));
        if (productsToInstall.length === 0) {
            logger_1.logger.warn(`${this.constructor.name}::extractProductsFromInstallConfiguration no valid product to install`);
            throw new Error("Invalid request no matching products found");
        }
        return {
            products: productsToInstall, licenses: cp.getLicensesToActivate() ?? productsToInstall.map(p => p.licenses[0]),
            selectedSamples: config.sampleLibrariesSelected
        };
    }
    static parseOfflineInstallRequest(url) {
        let path = url.searchParams.get("path") ?? "";
        let execute = (0, utils_1.parseBoolean)(url.searchParams.get("execute"), false);
        let closeCentral = (0, utils_1.parseBoolean)(url.searchParams.get("closeCentral"), false);
        let closeDAWs = (0, utils_1.parseBoolean)(url.searchParams.get("closeDaws"), true);
        let activate = (0, utils_1.parseBoolean)(url.searchParams.get("activate"), false);
        return {
            activate,
            path,
            execute,
            closeCentral,
            closeDAWs
        };
    }
    ;
    async showUserConsentDialogIfNeeded() {
        if (this.currentUserDetails?.consentType === types_11.eConsentType.privacyApproved) {
            await (0, utils_1.sleep)(common_6.RENDER_DEBOUNCE_MS);
            let result = await dialogService_1.dialogService.showCustomDialog(types_8.eCustomDialog.consent);
            try {
                if (result.resultObject) {
                    await this.updateUserDetails({ consentType: result.resultObject.consentType ?? types_11.eConsentType.privacyApproved });
                }
            }
            catch (e) {
                logger_1.logger.warn(`${this.constructor.name}::showUserConsentDialogIfNeeded error`, types_4.CentralError.parse(e));
            }
        }
    }
    static parseURLRequest(url) {
        let deepLinkLoginInfo = (0, common_7.getExternalLoginInfo)(url);
        let versionIDs = (0, utils_1.stringToIntegers)(url.searchParams.get("versionID") ?? "");
        let licenseIDs = (0, utils_1.stringToIntegers)(url.searchParams.get("licenseID") ?? "");
        let activate = (0, utils_1.parseBoolean)(url.searchParams.get("activate"), false);
        let execute = (0, utils_1.parseBoolean)(url.searchParams.get("execute"), false);
        let closeCentral = (0, utils_1.parseBoolean)(url.searchParams.get("closeCentral"), false);
        let autoClose = (0, utils_1.parseBoolean)(url.searchParams.get("autoClose"), false);
        let closeDAWs = (0, utils_1.parseBoolean)(url.searchParams.get("closeDaws"), true);
        let sampleLibrariesSelected = (0, utils_1.stringToIntegers)(url.searchParams.get("samples") ?? "")[0] ?? types_12.eSampleLibraryOptions.sd;
        let targetDeviceName = url.searchParams.get("deviceName") ?? "";
        let includeLicenses = (url.pathname.includes("install")) ? activate : true;
        return {
            ...deepLinkLoginInfo,
            install: versionIDs,
            licenses: includeLicenses ? licenseIDs : [],
            activate,
            autoStart: execute,
            closeDAWs,
            closeCentral,
            autoClose,
            sampleLibrariesSelected,
            targetDeviceName
        };
    }
    async switchAccountIfNeeded(newSessionData, userDetails, installSource) {
        if (this.currentlyLoggedIn && newSessionData.userGuid !== this.currentUserGuid) {
            this.saveDataOnLoginOrLogout(common_1.EMPTY_SESSION_DATA, true, null);
            this.saveDataOnLoginOrLogout(newSessionData, false, userDetails);
            await this.getRefreshProcess(types_6.eCentralProcessSource[installSource], types_1.eGetProductsTypes.full).perform();
        }
    }
    doSelectedProductsNeedVersionOrganizer(licenses) {
        const MAX_MAJOR = centralSettings_1.centralSettings.requiresVersionOrganizerUpToVersion;
        const MAX_VERSION = new types_9.Version(MAX_MAJOR, 0, 0, 0);
        let installedGuids = new Map();
        for (let iMajor = centralSettings_1.centralSettings.onlineProducts[0].repositoryKey; iMajor <= MAX_MAJOR; iMajor++) {
            installedGuids.set(iMajor, productGuidsStore_1.productGuidsStore.getInstalledGuids(iMajor));
        }
        return licenses.some((value) => (0, common_3.compareVersions)(value.licenseInfo.licensedVersion, MAX_VERSION) <= 0 ||
            this.products.some(p => p.name === value.product.name && p.repositoryKey <= MAX_MAJOR &&
                (p.isInstalled || p.isBundle && p.getGuids().some(g => installedGuids.get(p.repositoryKey)?.has(g)))));
    }
    async loginOrRefreshFromConfig(config) {
        let refreshType = types_1.eGetProductsTypes.licenses;
        let loginChange = false;
        if (config.loginToken && this.loginBehaviour.isTokenExpired(config.loginToken)) {
            logger_1.logger.warn(`${this.constructor.name}::loginOrRefreshFromConfig loginToken is expired`);
            return { status: types_1.eExternalProcessRequestStatus.linkExpired };
        }
        if (config.loginToken && config.userGuid !== this.currentUserGuid) {
            let loginInfo = {
                success: false, sessionData: { ...common_1.EMPTY_SESSION_DATA }, userDetails: null, persist: false, errorMessage: ""
            };
            try {
                loginInfo = await this.loginBehaviour.loginFromToken(config.loginToken);
                loginInfo = { ...loginInfo, persist: config.rememberMe };
            }
            catch (e) {
                logger_1.logger.error(`${this.constructor.name}::loginOrRefreshFromConfig failed to login with given token`);
            }
            if (!loginInfo || !loginInfo.success || !loginInfo.sessionData || !loginInfo.userDetails) {
                logger_1.logger.warn(`${this.constructor.name}::loginOrRefreshFromConfig loginToken was invalid, expired or could not be verified`);
                return { status: types_1.eExternalProcessRequestStatus.loginFailed, description: loginInfo.description };
            }
            else if (loginInfo.sessionData.userGuid !== config.userGuid) {
                logger_1.logger.warn(`${this.constructor.name}::loginOrRefreshFromConfig loginToken expected user mismatch with token`);
                return { status: types_1.eExternalProcessRequestStatus.loginFailed, description: loginInfo.description };
            }
            this.saveDataOnLoginOrLogout(loginInfo.sessionData, loginInfo.persist, loginInfo.userDetails);
            loginChange = true;
        }
        if (dialogService_1.dialogService.hasOpenedDialog()) {
            dialogService_1.dialogService.onRemoteRequest.notify();
            await (0, utils_1.sleep)(common_6.RENDER_DEBOUNCE_MS);
        }
        let process = this.getRefreshProcess("Refresh before running external command", refreshType, true);
        process = Session.withDialog(process, common_4.eAutoClosing.all);
        let refreshResult = await this.runProcess(process);
        if (!refreshResult.success) {
            if (refreshResult === common_1.ANOTHER_PROCESS_IS_ALREADY_RUNNING) {
                return { status: types_1.eExternalProcessRequestStatus.anotherProcessRunning };
            }
            return { status: types_1.eExternalProcessRequestStatus.refreshFailed };
        }
        return { status: types_1.eExternalProcessRequestStatus.success, loginChange };
    }
    hasUnactivatedLicenses() {
        return this.currentlyLoggedIn && this.products.some(p => p.licenses.some(l => l.userGuid === this.currentUserGuid && l.deviceID === common_1.CLOUD_DEVICE.id));
    }
    isNewUser() {
        return this.currentlyLoggedIn && !this.products.some(p => p.licenses.some(l => l.userGuid === this.currentUserGuid));
    }
    async showPromotionPopups() {
        if (this.currentlyLoggedIn) {
            await this.showLv1PromotionPopupsIfNeeded();
            await this.showAtbPromotionDialog();
        }
    }
    async showAtbPromotionDialog() {
        if (userSettings_1.userSettings.promotion.dontShowAtbForVersion && userSettings_1.userSettings.promotion.dontShowAtbForVersion < centralSettings_1.centralSettings.maxReleasedVersion &&
            centralSettings_1.centralSettings.maxReleasedVersion >= atbPromotion_1.AtbPromotion.promotedVersion) {
            let mode = this.metadata.subscriptionTier !== types_10.eSubscriptionTier.none
                ? atbPromotion_1.eAtbPromotionMode.subscriber
                : atbPromotion_1.eAtbPromotionMode.perpetual;
            let result = await dialogService_1.dialogService.showCustomDialog(types_8.eCustomDialog.atbPromotion, atbPromotion_1.AtbPromotion.partialInfoForMode(mode));
            if (!!result.resultObject.dontShowAgain) {
                await userSettings_1.userSettings.update({ promotion: { dontShowAtbForVersion: centralSettings_1.centralSettings.maxReleasedVersion, dontShowLv1UpdateVorVersion: centralSettings_1.centralSettings.lv1ReleasedVersion } });
            }
        }
    }
    async showLv1PromotionPopupsIfNeeded() {
        if (this.currentlyLoggedIn && osService_1.osService.metadata.isAIO) {
            let products = this.getProductCollection();
            let lv1Product = products.find(p => p.serverVersion.versionID == centralSettings_1.centralSettings.lv1VersionID);
            if (lv1Product) {
                let productsWithMetaData = new onlineSubscriptionReadyProductsCollection_1.OnlineSubscriptionReadyProductsCollection(false);
                productsWithMetaData.update(products);
                if (!productsWithMetaData.getInstalled().some(p => p.serverVersion.versionID == lv1Product.serverVersion.versionID)) {
                    await this.showLv1PromotionDialog();
                }
            }
        }
    }
    getLv1NewVersionProduct(products) {
        if (!this.currentlyLoggedIn || !osService_1.osService.metadata.isAIO) {
            return undefined;
        }
        let lv1Product = products.find(p => p.serverVersion.versionID == centralSettings_1.centralSettings.lv1VersionID);
        if (!lv1Product) {
            return undefined;
        }
        let hasOlderVersionInstalled = products.some(p => p.name === lv1Product.name &&
            p.installations.some(i => i.installedVersion.major > 0 && i.installedVersion.major < centralSettings_1.centralSettings.lv1ReleasedVersion));
        return hasOlderVersionInstalled ? lv1Product : undefined;
    }
    async showLv1PromotionDialog() {
        if (userSettings_1.userSettings.promotion.dontShowLv1UpdateVorVersion < centralSettings_1.centralSettings.lv1ReleasedVersion) {
            let result = await dialogService_1.dialogService.showCustomDialog(types_8.eCustomDialog.lv1Promotion, centralSettings_1.centralSettings.lv1ReleasedVersion);
            if (!!result.resultObject.dontShowAgain) {
                await userSettings_1.userSettings.update({ promotion: { dontShowAtbForVersion: centralSettings_1.centralSettings.maxReleasedVersion, dontShowLv1UpdateVorVersion: centralSettings_1.centralSettings.lv1ReleasedVersion } });
            }
        }
    }
    async showPaymentIssueDialogIfNecessary() {
        let problemSBS = this.products.find(p => p.licenses.some(l => l.isSBSPaymentIssue));
        if (!!problemSBS) {
            let license = problemSBS.licenses.find(l => l.isSBSPaymentIssue);
            let events = {
                ga: [{
                        eventName: types_13.eAnalyticsEvents.paymentPopupView,
                        parameters: {
                            "serial": license?.serialNumber || "N/A",
                            "orderID": license?.cmsOrderID?.toString() || "N/A"
                        }
                    }]
            };
            exports.session.runAnalyticsEvent(events).then();
            await dialogService_1.dialogService.showCustomDialog(types_8.eCustomDialog.paymentIssue, {
                cmsOrderID: problemSBS?.licenses.find(l => l.isSBSPaymentIssue)?.cmsOrderID
            });
        }
    }
    getDeviceById(id) {
        return devicesService_1.devicesService.physicalDevices.find(d => d.id === id);
    }
}
exports.Session = Session;
__decorate([
    decorators_1.bind
], Session.prototype, "remoteActivation", null);
__decorate([
    decorators_1.bind
], Session.prototype, "remoteInstallation", null);
__decorate([
    decorators_1.bind
], Session.prototype, "specifiedProductsInstallation", null);
__decorate([
    (0, decorators_1.singleExecutionAsync)(common_1.ANOTHER_PROCESS_IS_ALREADY_RUNNING)
], Session.prototype, "runActionFromConfig", null);
__decorate([
    decorators_1.bind
], Session.prototype, "runDiagnosisReport", null);
__decorate([
    decorators_1.bind
], Session.prototype, "revertDeviceNickNames", null);
__decorate([
    (0, decorators_1.singleExecutionAsync)(common_1.ANOTHER_PROCESS_IS_ALREADY_RUNNING)
], Session.prototype, "runProcess", null);
exports.session = new Session();
