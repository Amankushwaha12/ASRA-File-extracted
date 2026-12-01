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
exports.Splash = void 0;
const React = __importStar(require("react"));
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const userSettings_1 = require("../../services/configuration/user/userSettings");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const splash_1 = require("../../services/splash/splash");
const types_1 = require("../../services/async/types");
const autoupdate_1 = require("../../services/autoupdate/autoupdate");
const componentDecorators_1 = require("../shared/componentDecorators");
const decorators_1 = require("../../services/decorators/decorators");
const osService_1 = require("../../services/os/osService");
const types_2 = require("./types");
const common_1 = require("./common");
const types_3 = require("../../services/types");
const common_2 = require("../../services/version/common");
const logger_1 = require("../../services/log/logger");
const translation_1 = require("../../services/translation/translation");
const common_3 = require("../../services/progress/common");
const utils_1 = require("../../services/utils");
const splashErrorMessage_1 = require("./splashErrorMessage");
const common_4 = require("../shared/common");
const diagnosisReportProcess_1 = require("../../services/centralProcesses/diagnosisReportProcess");
const types_4 = require("../../services/centralProcesses/types");
const lodash_1 = require("lodash");
const imageIcon_1 = require("../shared/icons/imageIcon");
const sessionData_1 = require("../../session/sessionData");
const protocolURL_1 = require("../../services/protocolURI/protocolURL");
const types_5 = require("../../session/types");
const acceptOrViewEula_1 = __importDefault(require("./acceptOrViewEula"));
const updateInstallingMessage_1 = __importDefault(require("./updateInstallingMessage"));
const progressBar_1 = __importDefault(require("../shared/controls/progressBar"));
const closeIcon_1 = __importDefault(require("../shared/icons/closeIcon"));
const MIN_TIME_BEFORE_PROGRESS_COMPLETED_MS = 3000;
const MAX_PROGRESS_CAP = 95;
const STARTUP_UPDATE_CHECK_TIMEOUT_MS = 30000;
class Splash extends React.Component {
    constructor(props) {
        super(props);
        this.timeOfFirstProgress = 0;
        this.appRef = React.createRef();
        this.state = Splash.getDefaultState(autoupdate_1.autoUpdate.lastCheckUpdateResult);
        this.screenReaderID = (0, lodash_1.uniqueId)("screenReaderOnly");
    }
    static getDefaultState(checkUpdateResult, cancelled) {
        let checkUpdateStatus = (0, common_1.getCheckUpdateStatusFromCheckUpdateResult)(checkUpdateResult);
        let internalProgress = (0, common_1.getProgressReporterFromCheckUpdateStatus)(checkUpdateStatus);
        let eulaRequired = userSettings_1.userSettings.eula.acceptedVersion < centralSettings_1.centralSettings.eulaVersion;
        let appInvocationUrl = protocolURL_1.protocolURL.peek();
        let remoteURLRegExp = new RegExp(`//(?:${types_5.eRemoteAction.install}|${types_5.eRemoteAction.moveLicenses})\?`, 'i');
        if (eulaRequired && remoteURLRegExp.test(appInvocationUrl?.href ?? "")) {
            eulaRequired = false;
            logger_1.logger.info(`Splash::getDefaultState EULA accepted in remote assistance URL`);
        }
        return {
            appReady: false,
            canContinue: false,
            checkForUpdateStatus: checkUpdateStatus,
            internalProgressResult: null,
            eulaRequired: eulaRequired,
            updateCancelled: !!cancelled,
            internalProgress: internalProgress,
            showUpdateInBackgroundMessage: !!(checkUpdateResult?.success && checkUpdateResult?.updateAvailable && checkUpdateResult?.installOnExit),
            progress: common_3.INDECISIVE_PROGRESS,
            title: "",
            subTitle: "",
            description: ""
        };
    }
    static getFailedUpdateCheckResult(errorMessage) {
        return {
            success: false,
            updateAvailable: false,
            releaseDateAsString: "",
            releaseNotes: "",
            version: (0, common_2.versionMajorMinorFixToString)(appInformationService_1.appInformationService.version),
            isMandatory: false,
            errorMessage: errorMessage,
            installOnExit: false
        };
    }
    async componentDidMount() {
        splash_1.splashService.onShowSplash.subscribe(this.onAppPreparing);
        splash_1.splashService.onApplicationReady.subscribe(this.onAppReady);
        if (!this.state.eulaRequired) {
            await this.checkForUpdateOrNotifyRendererToPrepare();
        }
    }
    componentWillUnmount() {
        splash_1.splashService.onShowSplash.unsubscribe(this.onAppPreparing);
        splash_1.splashService.onApplicationReady.unsubscribe(this.onAppReady);
        this.toggleProgressEvents(this.state.internalProgress, null);
    }
    render() {
        let showUpdateMessage = this.state.appReady && !this.state.eulaRequired && this.state.showUpdateInBackgroundMessage;
        let showCloseIcon = this.state.canBeClosed;
        return React.createElement("div", { className: `splashScreen ${this.state.eulaRequired ? "eulaRequired" : ""}`, "aria-labelledby": this.state.eulaRequired ? "" : this.screenReaderID, "aria-describedby": this.state.eulaRequired ? "" : this.screenReaderID, ref: this.appRef, tabIndex: this.state.eulaRequired || this.hasError() ? common_4.TAB_INDEX_IGNORE : common_4.TAB_INDEX_AUTO, role: "application" },
            showCloseIcon && React.createElement("div", { className: "header" },
                React.createElement(closeIcon_1.default, { onClick: () => this.onCloseClick(), accessibility: { label: translation_1.translation.GENERIC__DIALOG__CLOSE_TITLE } })),
            React.createElement("div", { className: "screenReaderOnly", id: this.screenReaderID, "aria-label": this.getAriaLabel(), "aria-live": "polite", "aria-atomic": true, "aria-relevant": "additions text", "aria-hidden": !this.hasError() && this.state.eulaRequired }),
            React.createElement(imageIcon_1.MemoizedIcon, { imageUri: "splash/waves-logo.svg", altText: translation_1.translation.SPLASH__LOGO__ALT_TEXT }),
            React.createElement("label", { className: "name", "aria-hidden": false }, appInformationService_1.appInformationService.name),
            this.renderVersionOrUpdateAvailable(),
            this.renderMainContent(),
            this.state.internalProgressResult?.success && showUpdateMessage &&
                React.createElement(updateInstallingMessage_1.default, { onClick: () => Splash.onUpdateMessageClick() }));
    }
    renderVersionOrUpdateAvailable() {
        if (this.hasUpdate()) {
            const versionFrom = (0, common_2.versionMajorMinorFixToString)(appInformationService_1.appInformationService.version);
            const versionTo = autoupdate_1.autoUpdate.lastCheckUpdateResult?.version || "";
            const versionText = (0, utils_1.stringFormat)(translation_1.translation.AUTO_UPDATE__NEW_CENTRAL_VERSION_FROM_TO, versionFrom, versionTo);
            return React.createElement("div", { className: "updateMessage" },
                React.createElement("div", { className: "message" },
                    React.createElement("label", { key: "updateMessage", className: "updateMessage", role: "text" }, translation_1.translation.AUTO_UPDATE__NEW_CENTRAL_VERSION_IS_AVAILABLE),
                    osService_1.osService.metadata.isAIO && !this.updateCancelled() && React.createElement("span", null,
                        React.createElement("a", { onClick: () => this.onStopUpdateClick(), tabIndex: common_4.TAB_INDEX_AUTO, type: "button" }, translation_1.translation.AUTO_UPDATE__NEW_CENTRAL_VERSION_CLICK_TO_STOP_UPDATE))),
                React.createElement("div", { className: "details" },
                    React.createElement("label", { key: "versions", className: "versions", role: "text" }, versionText)));
        }
        return React.createElement("div", { className: "buildInfo", "aria-hidden": true },
            React.createElement("label", { className: "version" }, (0, common_2.versionMajorMinorFixToString)(appInformationService_1.appInformationService.version)),
            React.createElement("label", { className: "date" }, appInformationService_1.appInformationService.date.getFullYear()));
    }
    renderMainContent() {
        let updateRequired = this.hasUpdate();
        if (this.state.eulaRequired) {
            return React.createElement(acceptOrViewEula_1.default, { onEulaAccepted: () => this.onAcceptedEulaClick(), hasError: this.hasError() });
        }
        else if (this.hasError()) {
            return React.createElement(splashErrorMessage_1.SplashErrorMessage, { isErrorDuringUpdate: updateRequired, errorMessage: this.getErrorMessage(), onCloseClick: e => this.onCloseClick(e), onGenerateReport: () => this.generateReport(), autoFocus: true });
        }
        else if (this.state.internalProgress || this.updateCancelled()) {
            return this.renderProgress();
        }
        else if (this.state.internalProgressResult) {
            if (this.hasError()) {
                return null;
            }
            else if (updateRequired) {
                return React.createElement("label", { className: "autoUpdateSuccessMessage", role: "text", "aria-hidden": this.state.eulaRequired }, this.state.internalProgressResult.description);
            }
        }
        return null;
    }
    static isUpdateRequired(checkForUpdateStatus) {
        return [types_2.eSplashCheckForUpdateStatus.checking, types_2.eSplashCheckForUpdateStatus.hasUpdate].includes(checkForUpdateStatus);
    }
    async onAcceptedEulaClick() {
        let eula = { ...userSettings_1.userSettings.eula, acceptedVersion: centralSettings_1.centralSettings.eulaVersion };
        await userSettings_1.userSettings.update({ eula });
        this.updateAndSetState({
            ...this.state, eulaRequired: false
        }, () => setTimeout(() => {
            this.appRef.current?.focus();
            return this.checkForUpdateOrNotifyRendererToPrepare();
        }, common_4.FOCUS_MS));
    }
    async onStopUpdateClick() {
        let cancel = await autoupdate_1.autoUpdate.cancelUpdate();
        if (cancel) {
            this.setState({ updateCancelled: true }, () => splash_1.splashService.onPrepareApplication.notify(true));
        }
    }
    renderProgress() {
        let bottom = null;
        if (this.hasUpdate() || this.updateCancelled()) {
            bottom = React.createElement("label", { key: "bottom", className: "progressMessage", role: "text" },
                this.state.title,
                " ",
                this.state.subTitle);
        }
        else if (this.state.addendum) {
            bottom = React.createElement("label", { key: "bottom", className: "progressMessage", "aria-label": this.state.addendum, role: "text" }, this.state.addendum);
        }
        return React.createElement(React.Fragment, null,
            React.createElement(progressBar_1.default, { key: "progressBar", percentage: this.state.progress }),
            bottom);
    }
    onInternalProgressDone(progressDone) {
        this.updateAndSetState({ ...this.state, internalProgressResult: progressDone, internalProgress: null });
    }
    updateAndSetState(newState, callback) {
        let updateRequired = Splash.isUpdateRequired(newState.checkForUpdateStatus);
        let updateCancelled = this.state.updateCancelled;
        let canContinue = newState.appReady && !newState.eulaRequired && (!updateRequired && !newState.internalProgress || updateCancelled) && !this.state.showUpdateInBackgroundMessage;
        let autoClose = canContinue &&
            (!newState.internalProgressResult || newState.internalProgressResult.success);
        if (autoClose) {
            Splash.close();
            return;
        }
        this.setState({ ...newState, canContinue }, callback);
    }
    async onAppPreparing() {
        let newState = { ...Splash.getDefaultState(autoupdate_1.autoUpdate.lastCheckUpdateResult, this.state.updateCancelled) };
        this.toggleProgressEvents(this.state.internalProgress, newState.internalProgress);
        this.setState(newState);
    }
    onAppReady() {
        this.updateAndSetState({ ...this.state, appReady: true });
    }
    async onCloseClick(_) {
        await osService_1.osService.closeApp(false);
    }
    static close() {
        splash_1.splashService.onShowApp.notify(true);
    }
    static onUpdateMessageClick() {
        Splash.close();
    }
    hasUpdate() {
        return this.state.checkForUpdateStatus === types_2.eSplashCheckForUpdateStatus.hasUpdate;
    }
    hasError() {
        return !!this.state.internalProgressResult && (!this.state.internalProgressResult?.success || !!this.state.internalProgressResult?.error);
    }
    updateCancelled() {
        return this.state.updateCancelled;
    }
    getErrorMessage() {
        return this.state.internalProgressResult?.error?.message || this.state.internalProgressResult?.title || "";
    }
    getAriaLabel() {
        let result = `${appInformationService_1.appInformationService.name}`;
        if (this.hasError()) {
            result += ` ${this.getErrorMessage()}`;
        }
        else if (this.hasUpdate()) {
            result += ` ${translation_1.translation.AUTO_UPDATE__NEW_CENTRAL_VERSION_IS_AVAILABLE} ${this.state.title}`;
            if (this.state.internalProgressResult?.success) {
                result += ` ${translation_1.translation.AUTO_UPDATE__UPDATE_AND_RESTART__TITLE}`;
            }
        }
        else if (this.state.addendum) {
            result += ` ${this.state.addendum}`;
        }
        return result;
    }
    toggleProgressEvents(prevProgress, currentProgress) {
        prevProgress?.onProgress.unsubscribe(this.onProgress);
        prevProgress?.onDone.unsubscribe(this.onProgressDone);
        currentProgress?.onProgress.subscribe(this.onProgress);
        currentProgress?.onDone.subscribe(this.onProgressDone);
    }
    onProgress(progress) {
        let updateRequired = this.hasUpdate();
        if (!this.timeOfFirstProgress && !updateRequired) {
            this.timeOfFirstProgress = (new Date()).valueOf();
        }
        let p = updateRequired ? progress.progress : Math.min(progress.progress, MAX_PROGRESS_CAP);
        this.setState({ ...this.state, progress: p, title: progress.title, subTitle: progress.subTitle, addendum: progress.addendum, canBeClosed: progress.canBeCancelled === types_1.eProgressCanBeCancelled.yes });
    }
    async onProgressDone(progressDone) {
        this.setState({ ...this.state, title: progressDone.title, progress: 100, updateCancelled: !!progressDone.cancelled }, async () => {
            if (this.timeOfFirstProgress) {
                let delta = MIN_TIME_BEFORE_PROGRESS_COMPLETED_MS - ((new Date()).valueOf() - this.timeOfFirstProgress);
                if (delta > 0) {
                    await (0, utils_1.sleep)(delta);
                }
                this.timeOfFirstProgress = 0;
            }
            this.onInternalProgressDone(progressDone);
        });
    }
    async checkForUpdateOrNotifyRendererToPrepare() {
        let shouldPrepareRendererProcess = true;
        this.toggleProgressEvents(null, this.state.internalProgress);
        if (this.state.checkForUpdateStatus === types_2.eSplashCheckForUpdateStatus.checking) {
            try {
                let checkUpdateResult = await this.checkForUpdateWithTimeout();
                if (checkUpdateResult.success && checkUpdateResult.updateAvailable && !checkUpdateResult.installOnExit) {
                    shouldPrepareRendererProcess = false;
                }
                let newState = { ...Splash.getDefaultState(checkUpdateResult, this.state.updateCancelled) };
                this.toggleProgressEvents(this.state.internalProgress, newState.internalProgress);
                this.setState(newState, () => !this.state.eulaRequired && setTimeout(() => this.appRef.current?.focus(), common_4.FOCUS_MS));
            }
            catch (e) {
                logger_1.logger.error(`${this.constructor.name}::checkForUpdate - check for update failed`, types_3.CentralError.parse(e).message);
                new diagnosisReportProcess_1.DiagnosisReportProcess({
                    username: '', userGuid: '', timeToken: '', loggedIn: true
                }, types_4.eCentralProcessSource.stabilityReport).perform().then();
            }
        }
        if (shouldPrepareRendererProcess) {
            splash_1.splashService.onPrepareApplication.notify(true);
        }
    }
    async checkForUpdateWithTimeout() {
        let timeoutMessage = `Startup update check timed out after ${STARTUP_UPDATE_CHECK_TIMEOUT_MS}ms`;
        return await Promise.race([
            autoupdate_1.autoUpdate.checkForUpdate({ autoDownload: false }),
            (0, utils_1.sleep)(STARTUP_UPDATE_CHECK_TIMEOUT_MS).then(() => {
                logger_1.logger.warn(`${this.constructor.name}::checkForUpdateWithTimeout ${timeoutMessage}`);
                return Splash.getFailedUpdateCheckResult(timeoutMessage);
            })
        ]);
    }
    async generateReport() {
        let sessionData = sessionData_1.SessionData.createBlank();
        let process = new diagnosisReportProcess_1.DiagnosisReportProcess(sessionData, types_4.eCentralProcessSource.stabilityReport);
        let message = translation_1.translation.SPLASH__FAILED_TO_START_CENTRAL__GENERATE_REPORT_ADDENDUM;
        let prevState = this.state;
        process.onProgress.subscribe((p) => this.onProgress({ ...p, addendum: message }));
        this.setState({ ...this.state, internalProgress: process, internalProgressResult: null, addendum: message }, async () => {
            let result = await process.perform();
            let finalState = prevState;
            if (!result.success) {
                finalState = { ...prevState, addendum: result.title };
            }
            this.setState(finalState);
        });
    }
}
exports.Splash = Splash;
__decorate([
    decorators_1.bind
], Splash.prototype, "onAppPreparing", null);
__decorate([
    decorators_1.bind
], Splash.prototype, "onAppReady", null);
__decorate([
    componentDecorators_1.stopEvent
], Splash.prototype, "onCloseClick", null);
__decorate([
    decorators_1.bind
], Splash.prototype, "onProgress", null);
__decorate([
    decorators_1.bind
], Splash.prototype, "onProgressDone", null);
