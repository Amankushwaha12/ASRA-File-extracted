"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.offlineInstallerService = void 0;
const promiseFactory_1 = require("../async/promiseFactory");
const types_1 = require("../devices/types");
const devicesService_1 = require("../devices/devicesService");
const eventHandler_1 = require("../async/eventHandler");
const dialogService_1 = require("../dialog/dialogService");
const osService_1 = require("../os/osService");
const fileAssociation_1 = require("../fileAssociation/fileAssociation");
const common_1 = require("./common");
const types_2 = require("../types");
const logger_1 = require("../log/logger");
const utils_1 = require("../utils");
const userSettings_1 = require("../configuration/user/userSettings");
const path_1 = require("path");
const createInstaller_1 = require("../centralProcesses/createInstaller");
const types_3 = require("../os/types");
const shellProcess_1 = require("../externalProcess/shellProcess");
const splash_1 = require("../splash/splash");
const APP_SETUP_FILENAME_BASE = "Install_Waves_Central";
const INSTALL_DMG_TIMEOUT_MS = 2 * 60 * 1000;
const RELAUNCH_TIMEOUT_MS = 10000;
const RESTART_FOR_INSTALLER_PERSISTENCE = "OFFLINE_INSTALLER_RESTART_PENDING";
class OfflineInstallerService {
    constructor() {
        this._lastOfflineInstallerSelected = null;
        this.isInScan = false;
        this.restartHandled = false;
        this.isAppWindowOn = false;
        this.onSelectOfflineInstaller = new eventHandler_1.EventHandler();
    }
    init(behaviour, persistenceBehaviour) {
        this.behaviour = behaviour;
        this.persistenceBehaviour = persistenceBehaviour;
        devicesService_1.devicesService.onPhysicalDevicesChanged.subscribe(devices => this.rescan(devices));
        fileAssociation_1.fileAssociation.onOpenFileRequest.subscribe(filePath => this.onOpenFileRequested(filePath));
    }
    scan(path, device, rearrangeRelatedProducts) {
        return this.behaviour.scan(path, device, rearrangeRelatedProducts);
    }
    scanAndNotify(refresh = true) {
        if (this.isInScan) {
            return;
        }
        if (refresh) {
            devicesService_1.devicesService.refreshConnectedDevices().then(devices => this.rescan(devices));
        }
        else {
            this.rescan(devicesService_1.devicesService.physicalDevices).then();
        }
    }
    get onConnectedDevicesScanned() {
        return this.behaviour.onConnectedDevicesScanned;
    }
    selectOfflineInstaller(installer) {
        this._lastOfflineInstallerSelected = installer;
        try {
            let recentlyUsed = {
                ...userSettings_1.userSettings.recentlyUsed,
                offlineInstaller: installer.folder
            };
            userSettings_1.userSettings.update({ recentlyUsed }).catch(e => {
                let parsedError = types_2.CentralError.parse(e);
                logger_1.logger.warn("OfflineInstallerService::selectOfflineInstaller failed to save user settings", parsedError);
            });
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            logger_1.logger.warn("OfflineInstallerService::selectOfflineInstaller failed", parsedError);
        }
        this.onSelectOfflineInstaller.notify(installer);
    }
    get lastSelectedOfflineInstaller() {
        return this._lastOfflineInstallerSelected;
    }
    async rescan(devices) {
        try {
            if (this.isInScan || devices.length === 0) {
                return;
            }
            this.isInScan = true;
            let result = await (0, promiseFactory_1.whenAll)(devices
                .map(device => exports.offlineInstallerService.scan(device.path, device, true)));
            let knownInstallers = (0, utils_1.arrayJoiner)(result);
            if (this.lastSelectedOfflineInstaller) {
                let prevInstaller = this.lastSelectedOfflineInstaller;
                if (!knownInstallers.some(installer => installer.folder === prevInstaller.folder) && await osService_1.osService.exists(prevInstaller.folder)) {
                    knownInstallers.push(prevInstaller);
                }
            }
            this.onConnectedDevicesScanned.notify(knownInstallers);
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            logger_1.logger.warn("OfflineInstallerService::rescan failed", parsedError);
        }
        finally {
            this.isInScan = false;
        }
    }
    saveInstallerInfoToPath(path, offlineInstaller) {
        return this.behaviour.saveInstallerInfoToPath(path, offlineInstaller);
    }
    async browse() {
        let folder = await dialogService_1.dialogService.selectFolder({
            origin: this.lastSelectedOfflineInstaller?.folder ?? userSettings_1.userSettings.recentlyUsed.offlineInstaller,
            filters: [
                { name: "Central Install Package", extension: common_1.INSTALLER_METADATA_FILE_EXTENSION }
            ]
        });
        if (!folder) {
            return false;
        }
        return await this.loadFromPath(folder);
    }
    async loadFromPath(path) {
        let installers = await OfflineInstallerService.getInstallersInPath(path);
        if (installers.length === 0) {
            return false;
        }
        if (installers.length > 1) {
            let parent = (0, path_1.dirname)(installers[0].folder);
            let deviceId = installers[0].device.id;
            let others = installers.slice(1).filter(installer => installer.device.id === deviceId);
            if (others.some(installer => (0, path_1.dirname)(installer.folder) === parent)) {
                return false;
            }
        }
        this.selectOfflineInstaller(installers[0]);
        return true;
    }
    async haveInstallerInPath(path, title) {
        let installerPath = createInstaller_1.CreateInstaller.getInstallerNamedPath(path, title);
        let installers = await OfflineInstallerService.getInstallersInPath(installerPath);
        return installers.length > 0;
    }
    static async getInstallersInPath(path) {
        let device = await devicesService_1.devicesService.getDeviceFromPath(path);
        if (device) {
            device = { ...device, path: path, licenseLocation: path };
        }
        else {
            device = {
                status: types_1.eDeviceStatus.normal, path: path, id: "", licenseLocation: path, name: "", type: types_1.eDeviceType.computer
            };
        }
        return await exports.offlineInstallerService.scan(path, device, true);
    }
    async onOpenFileRequested(filePath) {
        if (!filePath.endsWith(common_1.INSTALLER_METADATA_FILE_EXTENSION)) {
            return;
        }
        await this.loadFromPath(filePath);
        if (this.isAppWindowOn) {
            await this.consumeRestartForInstaller();
            return;
        }
        if (this.restartHandled) {
            return;
        }
        this.restartHandled = true;
        if (await this.consumeRestartForInstaller()) {
            logger_1.logger.info("OfflineInstallerService::onOpenFileRequested already restarted for installer, loading without restarting");
            return;
        }
        if (this._lastOfflineInstallerSelected && (0, common_1.isInstallerNewerThanApp)(this._lastOfflineInstallerSelected)) {
            let setupFileInfo = await this.getCentralSetupFileInfo();
            if (!setupFileInfo) {
                logger_1.logger.warn("OfflineInstallerService::onOpenFileRequested missing Central setup file, skipping restart");
                return;
            }
            try {
                await this.restartAndInstallAppFromInstaller(setupFileInfo);
            }
            catch (e) {
                logger_1.logger.warn("OfflineInstallerService::onOpenFileRequested failed to install/relaunch Central from installer", types_2.CentralError.parse(e));
                await this.recoverFromFailedRestart();
            }
        }
    }
    async markRestartForInstaller() {
        if (!this.persistenceBehaviour) {
            logger_1.logger.warn("OfflineInstallerService::markRestartForInstaller missing persistence behaviour");
            return false;
        }
        return await this.persistenceBehaviour.save(RESTART_FOR_INSTALLER_PERSISTENCE, true);
    }
    async consumeRestartForInstaller() {
        let pending = await this.persistenceBehaviour?.load(RESTART_FOR_INSTALLER_PERSISTENCE);
        if (pending) {
            await this.persistenceBehaviour?.save(RESTART_FOR_INSTALLER_PERSISTENCE, null);
        }
        return !!pending;
    }
    async prepareForRestart() {
        let persistedFileAssociation = await fileAssociation_1.fileAssociation.persistAsync();
        if (!persistedFileAssociation) {
            logger_1.logger.warn("OfflineInstallerService::prepareForRestart failed to persist file association");
            return false;
        }
        let markedRestart = await this.markRestartForInstaller();
        if (!markedRestart) {
            logger_1.logger.warn("OfflineInstallerService::prepareForRestart failed to persist restart marker");
            return false;
        }
        try {
            await splash_1.splashService.setRestartOnSplash(true);
        }
        catch (e) {
            logger_1.logger.warn("OfflineInstallerService::prepareForRestart failed to set restartOnSplash", types_2.CentralError.parse(e));
            await this.consumeRestartForInstaller();
            return false;
        }
        logger_1.logger.info("OfflineInstallerService::prepareForRestart restartOnSplash", splash_1.splashService.restartOnSplash);
        return true;
    }
    async getCentralSetupFileInfo() {
        if (!this._lastOfflineInstallerSelected) {
            return null;
        }
        let ext = (osService_1.osService.osType === types_3.eOSType.mac) ? "dmg" : "exe";
        let setupFilename = `${APP_SETUP_FILENAME_BASE}.${ext}`;
        let setupFile = osService_1.osService.concatPath(this._lastOfflineInstallerSelected.folder, setupFilename);
        if (!await osService_1.osService.exists(setupFile)) {
            return null;
        }
        return { ext, setupFilename, setupFile };
    }
    async recoverFromFailedRestart() {
        await this.consumeRestartForInstaller();
        try {
            await splash_1.splashService.setRestartOnSplash(false);
        }
        catch (e) {
            logger_1.logger.warn("OfflineInstallerService::recoverFromFailedRestart failed to clear restartOnSplash", types_2.CentralError.parse(e));
        }
        splash_1.splashService.showApp();
    }
    async installAppFromDmgWithTimeout(setupFile) {
        await Promise.race([
            (0, common_1.installAppFromDmg)(setupFile),
            (0, utils_1.sleep)(INSTALL_DMG_TIMEOUT_MS).then(() => {
                throw new Error(`Installing Central from DMG timed out after ${INSTALL_DMG_TIMEOUT_MS}ms`);
            })
        ]);
    }
    async restartAndInstallAppFromInstaller(setupFileInfo) {
        if (setupFileInfo.ext === "dmg") {
            await this.installAppFromDmgWithTimeout(setupFileInfo.setupFile);
            if (!await this.prepareForRestart()) {
                return;
            }
            await osService_1.osService.closeApp(true);
            await (0, utils_1.sleep)(RELAUNCH_TIMEOUT_MS);
            throw new Error("Central did not quit after relaunch request");
        }
        else {
            shellProcess_1.shellProcess.start(`"${setupFileInfo.setupFile}"`).then(() => { });
            let quit = await (0, common_1.waitForInstallerExe)(setupFileInfo.setupFilename);
            if (!quit) {
                throw new Error("Central installer did not launch");
            }
            if (!await this.prepareForRestart()) {
                return;
            }
            await osService_1.osService.closeApp(false);
            await (0, utils_1.sleep)(RELAUNCH_TIMEOUT_MS);
            throw new Error("Central did not quit after installer launch");
        }
    }
}
exports.offlineInstallerService = new OfflineInstallerService();
