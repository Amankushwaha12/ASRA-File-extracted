"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eUpdateState = exports.ElectronMainUpdate = void 0;
const electron_1 = require("electron");
const electron_updater_1 = require("electron-updater");
const logger_1 = require("../../log/logger");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const common_1 = require("./common");
const eventHandler_1 = require("../../async/eventHandler");
const common_2 = require("../../version/common");
const appInformationService_1 = require("../../appInformation/appInformationService");
const utils_1 = require("../../utils");
const types_1 = require("../../async/types");
const centralSettings_1 = require("../../configuration/central/centralSettings");
const types_2 = require("../../types");
const translation_1 = require("../../translation/translation");
const common_3 = require("../../async/bridge/common");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const common_4 = require("../../initialization/behaviours/common");
const types_3 = require("../../initialization/behaviours/types");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
const osService_1 = require("../../os/osService");
const common_5 = require("../../progress/common");
const fileAssociation_1 = require("../../fileAssociation/fileAssociation");
const protocolURL_1 = require("../../protocolURI/protocolURL");
class ElectronMainUpdate {
    constructor() {
        this.downloadMonitorTimeoutInSeconds = 60;
        this.mb = 2 ** 20;
        this.kb = 2 ** 10;
        this.rendererCheckBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.AUTO_UPDATE_CHECK_FOR_UPDATE, (_, options) => this.checkForUpdate(options));
        this.rendererCancelRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.AUTO_UPDATE_CANCEL_REQUEST, (_, options) => this.cancelUpdate(options));
        this.onUpdateProgress = new eventHandler_1.EventHandler();
        this.rendererProgressBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.AUTO_UPDATE_DOWNLOAD_PROGRESS);
        this.state = eUpdateState.notStarted;
        this.onUpdateProgress.subscribe(p => this.rendererProgressBridge.bridge(common_3.ELECTRON_MAIN_PROCESS_ID, p));
        this.onUpdateProgress.subscribe(p => this.setBrowserWindowProgress(p));
        electron_updater_1.autoUpdater.logger = logger_1.logger;
        electron_updater_1.autoUpdater.on("checking-for-update", () => logger_1.logger.verbose(`${this.constructor.name}::checking-for-update started`));
        electron_updater_1.autoUpdater.on("update-available", async (updateInfo) => {
            logger_1.logger.verbose(`${this.constructor.name}::update-available`, updateInfo);
            this.cancellationToken = new electron_updater_1.CancellationToken();
            await electron_updater_1.autoUpdater.downloadUpdate(this.cancellationToken).catch((e) => {
                if (!e.message.toLowerCase().includes("cancelled")) {
                    throw e;
                }
            });
        });
        electron_updater_1.autoUpdater.on("update-cancelled", async (updateInfo) => {
            electron_updater_1.autoUpdater.removeAllListeners('update-downloaded');
            this.state = eUpdateState.downloadCanceled;
            logger_1.logger.info('Download cancelled.');
            this.onUpdateProgress.notify({
                title: translation_1.translation.AUTO_UPDATE__DOWNLOADING_CANCELLING__TITLE,
                subTitle: "",
                description: "",
                progress: 0.0,
                status: types_1.eProgressStatus.cancelled
            });
            this.resetDownloadFailoverTimeout(false);
        });
        electron_updater_1.autoUpdater.on("error", err => {
            let parsedError = types_2.CentralError.parse(err);
            if (this.changeStateToFailed(parsedError.message)) {
                logger_1.logger.error(`${this.constructor.name}::error an error has occurred`, parsedError.message, parsedError.stack);
            }
            else {
                logger_1.logger.error(`${this.constructor.name}::error an error has occurred and the previous error was not resolved`, parsedError.message, parsedError.stack);
            }
        });
        electron_updater_1.autoUpdater.on("download-progress", ev => {
            this.state = eUpdateState.downloading;
            let sizeInMB = Math.round(ev.total / this.mb);
            let downloaded = ev.transferred < this.mb ? `${Math.round(ev.transferred / this.kb)}KB`
                : `${Math.round(ev.transferred / this.mb)}MB`;
            let bps = ev.bytesPerSecond < this.mb ? `${Math.round(ev.bytesPerSecond / this.kb)}KB/s`
                : `${Math.round(ev.bytesPerSecond / this.mb)}MB/s`;
            let progressText = `${downloaded} / ${sizeInMB}MB @ ${bps}`;
            logger_1.logger.info(`${this.constructor.name}::download-progress download progress ${progressText}`);
            this.onUpdateProgress.notify({
                title: translation_1.translation.AUTO_UPDATE__DOWNLOADING_LATEST_CENTRAL_VERSION__TITLE,
                subTitle: progressText,
                description: bps,
                progress: ev.percent,
                status: types_1.eProgressStatus.running
            });
            this.resetDownloadFailoverTimeout(true);
        });
        electron_updater_1.autoUpdater.on("update-downloaded", updateDownloadedEvent => {
            logger_1.logger.verbose(`${this.constructor.name}::update-downloaded`, updateDownloadedEvent);
            this.state = eUpdateState.downloadSucceeded;
            this.onUpdateProgress.notify({
                title: translation_1.translation.AUTO_UPDATE__DOWNLOAD_UPDATE_COMPLETED__TITLE,
                description: translation_1.translation.AUTO_UPDATE__UPDATE_AND_RESTART__TITLE,
                progress: 100,
                status: types_1.eProgressStatus.success
            });
            this.resetDownloadFailoverTimeout(false);
            this.afterDownloadCompleted();
        });
    }
    static async checkForUpdatesAndNotifyWithTimeout() {
        return await Promise.race([
            electron_updater_1.autoUpdater.checkForUpdatesAndNotify(),
            (0, utils_1.sleep)(ElectronMainUpdate.CHECK_FOR_UPDATE_TIMEOUT_MS).then(() => {
                throw new Error(`Check for update timed out after ${ElectronMainUpdate.CHECK_FOR_UPDATE_TIMEOUT_MS}ms`);
            })
        ]);
    }
    setBrowserWindowProgress(progress) {
        let electronProgress = 0;
        let progressDone = [types_1.eProgressStatus.cancelled, types_1.eProgressStatus.fail, types_1.eProgressStatus.success].includes(progress.status);
        let fixesProgress = progress.progress === 0 || progress.progress === common_5.INDECISIVE_PROGRESS ? progress.progress : progress.progress * .01;
        electronProgress = progressDone ? common_5.INDECISIVE_PROGRESS : fixesProgress;
        electron_1.BrowserWindow.getAllWindows().forEach(win => win.setProgressBar(electronProgress));
    }
    async checkForUpdate(options) {
        if (this.lastCheckResult) {
            return this.lastCheckResult;
        }
        let result = {
            success: false,
            updateAvailable: false,
            isMandatory: false,
            releaseDateAsString: "",
            releaseNotes: "",
            version: (0, common_2.versionMajorMinorFixToString)(appInformationService_1.appInformationService.version),
            installOnExit: ElectronMainUpdate.shouldInstallSilently()
        };
        if (!electron_1.app.isPackaged || (((0, utils_1.isDev)() || (0, common_4.isSwitchOn)(types_3.eCommandLineSwitch.noAutoupdate)))) {
            let flagDescription = (0, utils_1.isDev)() ? "running in dev-mode" : common_4.ELECTRON_COMMAND_LINE_ARGUMENTS[types_3.eCommandLineSwitch.noAutoupdate].description;
            logger_1.logger.verbose(`${this.constructor.name}::checkUpdate skipped because ${flagDescription}`);
            result.success = true;
        }
        else {
            try {
                logger_1.logger.verbose(`${this.constructor.name}::checkUpdate set url to ${centralRemoteConfiguration_1.centralRemoteConfiguration.getAutoUpdateUri}`);
                electron_updater_1.autoUpdater.requestHeaders = { ...centralRemoteConfiguration_1.centralRemoteConfiguration.customHeaders };
                electron_updater_1.autoUpdater.autoDownload = options.autoDownload;
                electron_updater_1.autoUpdater.setFeedURL(centralRemoteConfiguration_1.centralRemoteConfiguration.getAutoUpdateUri);
                let response = await ElectronMainUpdate.checkForUpdatesAndNotifyWithTimeout();
                result.success = true;
                if (response?.updateInfo?.version) {
                    let reportedVersion = response.updateInfo.version;
                    result.updateAvailable = (0, common_2.compareVersions)(appInformationService_1.appInformationService.version, (0, common_2.extractVersionFromString)(reportedVersion)) < 0;
                    result.isMandatory = result.updateAvailable;
                    result.releaseDateAsString = (0, utils_1.isDate)(response.updateInfo.releaseDate) ? (0, utils_1.dateFormat)(response.updateInfo.releaseDate, centralSettings_1.centralSettings.dateOnlyFormat) : "";
                    result.releaseNotes = response.updateInfo.releaseNotes;
                    result.version = reportedVersion;
                    if (result.updateAvailable && options.autoDownload) {
                        logger_1.logger.info(`${this.constructor.name}::checkUpdate new version is available ${result.version}`);
                        this.resetDownloadFailoverTimeout(true);
                    }
                    else {
                        logger_1.logger.verbose(`${this.constructor.name}::checkUpdate no update`, result);
                    }
                }
                else {
                    logger_1.logger.warn(`${this.constructor.name}::checkUpdate the response is not in the valid format`, response);
                }
            }
            catch (e) {
                let parsedError = types_2.CentralError.parse(e);
                logger_1.logger.error(`${this.constructor.name}::checkUpdate failed`, parsedError.message);
                result.errorMessage = parsedError.message;
            }
        }
        this.lastCheckResult = result;
        return this.lastCheckResult;
    }
    async cancelUpdate(options) {
        let cancelResult = {
            result: false
        };
        if (options.shouldCancelUpdate) {
            const response = electron_1.dialog.showMessageBoxSync(electron_1.BrowserWindow.getFocusedWindow(), {
                type: 'question',
                buttons: [translation_1.translation.AUTO_UPDATE__CANCEL__YES, translation_1.translation.AUTO_UPDATE__CANCEL__NO],
                message: translation_1.translation.AUTO_UPDATE__CANCEL__TITLE,
            });
            if (response === 0) {
                this.cancellationToken?.cancel();
                cancelResult = { result: true };
            }
        }
        return cancelResult;
    }
    afterDownloadCompleted() {
        if (this.cancellationToken?.cancelled) {
            return;
        }
        if (this.lastCheckResult?.installOnExit) {
            logger_1.logger.info(`${this.constructor.name}::afterDownloadCompleted silent mode, the updates will install when the app is closed.`);
            this.state = eUpdateState.pendingSilentInstall;
            electron_1.app.removeAllListeners("window-all-closed");
            electron_1.app.addListener("window-all-closed", () => this.quitAndInstall(false));
        }
        else {
            setTimeout(() => {
                if (!this.cancellationToken?.cancelled) {
                    this.quitAndInstall(true);
                }
            }, common_1.TIME_TO_WAIT_AFTER_UPDATE_IN_MS);
        }
    }
    quitAndInstall(relaunchApp) {
        this.state = eUpdateState.installStarted;
        electron_1.app.removeAllListeners("window-all-closed");
        logger_1.logger.info(`${this.constructor.name}::quitAndInstall was called, removed all window-all-closed listeners`);
        for (let bw of electron_1.BrowserWindow.getAllWindows()) {
            bw.removeAllListeners("close");
            logger_1.logger.info(`${this.constructor.name}::quitAndInstall removed browser close event listeners, now will close window ${bw.id}`);
            bw.close();
        }
        logger_1.logger.info(`${this.constructor.name}::quitAndInstall calling autoUpdate's quitAndInstall`);
        try {
            fileAssociation_1.fileAssociation.persist();
            protocolURL_1.protocolURL.persist();
        }
        catch (e) {
            logger_1.logger.error('ElectronMainUpdate::quitAndInstall persist after autoupdate failed', e);
        }
        electron_updater_1.autoUpdater.quitAndInstall(true, relaunchApp);
    }
    changeStateToFailed(reason) {
        let prevState = this.state;
        switch (prevState) {
            case eUpdateState.notStarted:
                this.state = eUpdateState.warmUpFailed;
                break;
            case eUpdateState.warmUpFailed:
                break;
            case eUpdateState.checkingForUpdate:
                this.state = eUpdateState.checkingForUpdateFailed;
                break;
            case eUpdateState.checkingForUpdateFailed:
                break;
            case eUpdateState.checkingForUpdateCompletedNoUpdates:
                this.state = eUpdateState.errorGeneral;
                break;
            case eUpdateState.checkingForUpdatesCompletedHasUpdates:
                this.state = eUpdateState.errorGeneral;
                break;
            case eUpdateState.downloading:
                this.state = eUpdateState.downloadFailed;
                this.onUpdateProgress.notify({
                    title: translation_1.translation.AUTO_UPDATE__FAILED__TITLE,
                    description: reason,
                    progress: 0,
                    status: types_1.eProgressStatus.fail
                });
                this.resetDownloadFailoverTimeout(false);
                break;
            case eUpdateState.downloadFailed:
                break;
            case eUpdateState.downloadSucceeded:
                this.state = eUpdateState.errorBeforeInstall;
                break;
            case eUpdateState.errorBeforeInstall:
                break;
            case eUpdateState.pendingSilentInstall:
            case eUpdateState.installStarted:
                this.state = eUpdateState.installFailed;
                break;
            case eUpdateState.installFailed:
                break;
            default:
                break;
        }
        logger_1.logger.error(`${this.constructor.name}::changeStateToFailed state changed from ${eUpdateState[prevState]} to ${eUpdateState[this.state]}`, reason);
        return this.state !== prevState;
    }
    resetDownloadFailoverTimeout(activate) {
        if (this.downloadMonitorTimeout) {
            clearTimeout(this.downloadMonitorTimeout);
        }
        if (activate) {
            this.downloadMonitorTimeout = setTimeout(() => {
                this.onUpdateProgress.notify({
                    title: translation_1.translation.AUTO_UPDATE__FAILED__TITLE,
                    description: translation_1.translation.AUTO_UPDATE__NO_PROGRESS_REPORTED_FOR_SEVERAL_MINUTES__MESSAGE,
                    progress: 0,
                    status: types_1.eProgressStatus.fail
                });
                this.changeStateToFailed(`Download has timed out after ${this.downloadMonitorTimeoutInSeconds} seconds`);
            }, this.downloadMonitorTimeoutInSeconds * 1000);
        }
    }
    static shouldInstallSilently() {
        return osService_1.osService.metadata.isVenue;
    }
}
exports.ElectronMainUpdate = ElectronMainUpdate;
ElectronMainUpdate.CHECK_FOR_UPDATE_TIMEOUT_MS = 30000;
var eUpdateState;
(function (eUpdateState) {
    eUpdateState[eUpdateState["notStarted"] = 0] = "notStarted";
    eUpdateState[eUpdateState["warmUpFailed"] = 1] = "warmUpFailed";
    eUpdateState[eUpdateState["checkingForUpdate"] = 2] = "checkingForUpdate";
    eUpdateState[eUpdateState["checkingForUpdateFailed"] = 3] = "checkingForUpdateFailed";
    eUpdateState[eUpdateState["checkingForUpdateCompletedNoUpdates"] = 4] = "checkingForUpdateCompletedNoUpdates";
    eUpdateState[eUpdateState["checkingForUpdatesCompletedHasUpdates"] = 5] = "checkingForUpdatesCompletedHasUpdates";
    eUpdateState[eUpdateState["downloading"] = 6] = "downloading";
    eUpdateState[eUpdateState["downloadFailed"] = 7] = "downloadFailed";
    eUpdateState[eUpdateState["downloadSucceeded"] = 8] = "downloadSucceeded";
    eUpdateState[eUpdateState["errorBeforeInstall"] = 9] = "errorBeforeInstall";
    eUpdateState[eUpdateState["installStarted"] = 10] = "installStarted";
    eUpdateState[eUpdateState["installFailed"] = 11] = "installFailed";
    eUpdateState[eUpdateState["errorGeneral"] = 12] = "errorGeneral";
    eUpdateState[eUpdateState["pendingSilentInstall"] = 13] = "pendingSilentInstall";
    eUpdateState[eUpdateState["downloadCanceled"] = 14] = "downloadCanceled";
})(eUpdateState || (exports.eUpdateState = eUpdateState = {}));
