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
exports.Progress = void 0;
const React = __importStar(require("react"));
const lodash_1 = require("lodash");
const types_1 = require("../../services/dialog/types");
const types_2 = require("../../services/async/types");
const logger_1 = require("../../services/log/logger");
const translation_1 = require("../../services/translation/translation");
const componentDecorators_1 = require("../shared/componentDecorators");
const osService_1 = require("../../services/os/osService");
const utils_1 = require("../../services/utils");
const openExternal_1 = require("../../services/externalProcess/openExternal");
const shutdown_1 = require("../../services/shutdown/shutdown");
const common_1 = require("../shared/common");
const decorators_1 = require("../../services/decorators/decorators");
const userSettings_1 = require("../../services/configuration/user/userSettings");
const common_2 = require("../../session/common");
const imageIcon_1 = require("../shared/icons/imageIcon");
const externalLink_1 = require("../shared/links/externalLink");
const tour_1 = require("../tour/tour");
const types_3 = require("../tour/types");
const keyNames_1 = require("../shared/keyNames");
const dialogService_1 = require("../../services/dialog/dialogService");
const session_1 = require("../../session/session");
const appProgressReporter_1 = require("../../services/progress/appProgressReporter");
const closeIcon_1 = __importDefault(require("../shared/icons/closeIcon"));
const progressBar_1 = __importDefault(require("../shared/controls/progressBar"));
const classnames_1 = __importDefault(require("classnames"));
const PRECISION = 1;
const WAIT_TO_CLOSE = 500;
const SCREEN_READER_UPDATE_INTERVAL = 3000;
const DESCRIPTION_REGEX = /\[([^|]+)\|([^\]]+)]/;
const CONFIRMATION_TITLE_MAX_LEN = 75;
const DIALOG_CLOSE_MS = 50;
class Progress extends React.Component {
    constructor(props) {
        super(props);
        this.dialogElementRef = React.createRef();
        let fail = !!props.args?.[1];
        let title = (fail) ? translation_1.translation.PROGRESS__INSTALLATION_FAILED_TITLE : translation_1.translation.PROGRESS__PREPARING_TITLE;
        let description = (fail) ? translation_1.translation.INSTALLATION__AN_UNRECOGNIZED_ERROR__ASSISTANCE_MESSAGE : "";
        let done = fail;
        let restartAppRequired = false;
        let customMessage = props.args?.[2];
        customMessage && ({ title, description, restartAppRequired } = customMessage);
        this.progressReporterWithRestartRequired = props.args ? props.args[0] : null;
        this.iconProgressBar = !!this.progressReporterWithRestartRequired?.iconProgressBar;
        this.state = {
            percentage: 0,
            screenReaderPrefix: translation_1.translation.PROGRESS__PREPARING_TITLE,
            indecisive: true,
            title,
            subTitle: "",
            description,
            addendum: "",
            done,
            showCloseDialog: false,
            success: false,
            canBeCancelled: types_2.eProgressCanBeCancelled.yes,
            restartRequired: false,
            restartAppRequired: !!restartAppRequired,
            callingForCancel: types_2.eProgressWhoIsCallingForCancel.none
        };
    }
    componentDidMount() {
        if (this.progressReporterWithRestartRequired) {
            this.progressReporterWithRestartRequired.onProgress.subscribe(this.onProgress);
            this.progressReporterWithRestartRequired.onDone.subscribe(this.onDone);
        }
        document.addEventListener("keydown", this.onKeyDown);
        shutdown_1.shutdownService.register(this.closeWindowCheck);
        tour_1.tourService.handleDrawerAction(types_3.eDrawerActionPhase.eInProcess);
        this.delayedFocusTimer = setTimeout(() => this.dialogElementRef.current?.focus(), common_1.FOCUS_MS);
        this.screenReaderInterval = setInterval(() => this.updateScreenReaderPrefix(), SCREEN_READER_UPDATE_INTERVAL);
        this.props.onBeforeClose.subscribe(this.onBeforeClose);
        dialogService_1.dialogService.onRemoteRequest.subscribe(this.closeOnRemoteRequest);
    }
    componentWillUnmount() {
        this.delayedFocusTimer && clearTimeout(this.delayedFocusTimer);
        this.screenReaderInterval && clearInterval(this.screenReaderInterval);
        if (this.progressReporterWithRestartRequired) {
            this.progressReporterWithRestartRequired.onProgress.unsubscribe(this.onProgress);
            this.progressReporterWithRestartRequired.onDone.unsubscribe(this.onDone);
        }
        document.removeEventListener("keydown", this.onKeyDown);
        shutdown_1.shutdownService.unregister(this.closeWindowCheck);
        this.props.onBeforeClose.unsubscribe(this.onBeforeClose);
        dialogService_1.dialogService.onRemoteRequest.unsubscribe(this.closeOnRemoteRequest);
    }
    render() {
        let statusClass;
        let showCloseIcon = this.shouldShowCloseIcon();
        if (this.state.done) {
            statusClass = `done ${this.state.success ? "success" : "failed"}`;
        }
        else {
            statusClass = this.state.indecisive ? "indecisive" : "active";
        }
        return React.createElement("div", { className: `progress ${statusClass}` },
            showCloseIcon && React.createElement("div", { className: "progressHeader" },
                React.createElement(closeIcon_1.default, { onClick: e => this.onCancelClick(e), accessibility: { label: translation_1.translation.GENERIC__DIALOG__CLOSE_TITLE } })),
            this.renderContent(),
            this.renderActionsOrAddendum());
    }
    renderContent() {
        let dialogIconName = null;
        let title = this.state.title;
        let description = this.state.description;
        let showProgressBar = true;
        let showDescription = false;
        let titleClass = "title";
        if (this.state.done) {
            dialogIconName = this.state.success ? "success" : "failed";
            showProgressBar = false;
            if (this.state.restartRequired) {
                showDescription = true;
                description = translation_1.translation.PROGRESS__RESTART_IS_REQUIRED_TITLE;
            }
            else {
                showDescription = (!this.state.success || !!this.props.handleCloseOutside) && !!this.state.description;
            }
        }
        else if (this.state.showCloseDialog) {
            dialogIconName = "stop";
            title = this.progressReporterWithRestartRequired && this.progressReporterWithRestartRequired.cancelMessage || translation_1.translation.PROGRESS__CANCEL_PROCESS_ARE_YOU_SURE_TITLE;
            if (this.state.callingForCancel === types_2.eProgressWhoIsCallingForCancel.window) {
                title = React.createElement(React.Fragment, null,
                    title,
                    " ",
                    React.createElement("span", { className: "subTitle" },
                        " ",
                        translation_1.translation.PROGRESS__QUIT_CENTRAL_NOTIFY));
            }
            description = "";
            showProgressBar = false;
        }
        else if (this.state.subTitle) {
            title = React.createElement(React.Fragment, null,
                title,
                " ",
                React.createElement("span", { className: "subTitle" },
                    " ",
                    this.state.subTitle));
        }
        else if (this.state.percentage > 0) {
            title = React.createElement(React.Fragment, null,
                title,
                " ",
                React.createElement("span", { "aria-hidden": true, className: "subTitle" },
                    " ",
                    this.state.percentage.toFixed(PRECISION),
                    "%"));
        }
        let descriptionHtml = showDescription ? this.processDescription(description) : "";
        let descriptionText = showDescription ? description.replace(DESCRIPTION_REGEX, "$2") : "";
        let screenReaderText = this.state.showCloseDialog ? "" : `${this.state.screenReaderPrefix} ${this.state.addendum ?? ""} ${descriptionText}`;
        titleClass = (0, classnames_1.default)(titleClass, { overflow: typeof (title) === "string" && title.length > CONFIRMATION_TITLE_MAX_LEN });
        return React.createElement(React.Fragment, null,
            React.createElement("div", { className: "screenReaderOnly", "aria-label": screenReaderText, "aria-live": "assertive" }),
            dialogIconName &&
                React.createElement(imageIcon_1.MemoizedIcon, { key: "icon", className: "dialogIcon", imageUri: `dialogs/${dialogIconName}.svg` }),
            React.createElement("a", { key: "title", className: titleClass, role: "progress", "aria-label": " ", tabIndex: common_1.TAB_INDEX_IGNORE, ref: this.dialogElementRef }, title),
            descriptionHtml &&
                React.createElement("label", { key: "description", className: "description", title: descriptionText, "aria-hidden": true }, descriptionHtml),
            showProgressBar && React.createElement(progressBar_1.default, { percentage: this.state.percentage }));
    }
    renderActionsOrAddendum() {
        let actions = null;
        let actionsClasses = "actions";
        if (this.state.done) {
            if (this.props.handleCloseOutside) {
            }
            else {
                let closeOrRestartButton;
                let copyErrorOrExitCentralButton;
                if (this.state.restartRequired || this.state.restartAppRequired) {
                    closeOrRestartButton = React.createElement("button", { className: "restart", key: "restart", autoFocus: true, onClick: e => this.onRestartClick(e) }, translation_1.translation.PROGRESS__RESTART_TITLE);
                }
                else {
                    closeOrRestartButton = React.createElement("button", { className: "close", onClick: e => this.onClose(e), autoFocus: this.state.done, "aria-label": translation_1.translation.GENERIC__DIALOG_BACK_BUTTON_TITLE__ACCESSIBILITY }, translation_1.translation.PROGRESS__OK_TITLE);
                }
                if (this.state.success) {
                    copyErrorOrExitCentralButton = userSettings_1.userSettings.advancedMode.showExitOnProcessDone &&
                        React.createElement("button", { className: "exitApp nondescript", key: "copyError", onClick: e => this.onCloseCentralClick(e) }, translation_1.translation.SETTINGS__CLEAR_CACHE__EXIT_CENTRAL_TITLE);
                }
                else if (this.progressReporterWithRestartRequired) {
                    copyErrorOrExitCentralButton =
                        React.createElement("button", { className: "copyError nondescript", onClick: e => this.onSupportClick(e), key: "copy" }, this.progressReporterWithRestartRequired.support.errorTitle);
                }
                actions = React.createElement(React.Fragment, null,
                    copyErrorOrExitCentralButton,
                    closeOrRestartButton);
            }
        }
        else if (this.state.showCloseDialog) {
            let buttonLabel = this.progressReporterWithRestartRequired && this.progressReporterWithRestartRequired.cancelMessage || translation_1.translation.PROGRESS__CANCEL_PROCESS_ARE_YOU_SURE_TITLE;
            actions = React.createElement(React.Fragment, null,
                React.createElement("button", { className: "no nondescript", key: "no", onClick: e => this.onAbortCancel(e) }, translation_1.translation.PROGRESS__NO_TITLE),
                React.createElement("button", { className: "yes", key: "yes", autoFocus: true, "aria-label": buttonLabel, onClick: e => this.onConfirmedCancel(e) }, translation_1.translation.PROGRESS__YES_TITLE));
        }
        else if (this.state.addendum) {
            actions = React.createElement("label", null, this.state.addendum);
            actionsClasses = (0, classnames_1.default)(`addendum`, { download: this.state.addendum.includes(" @ ") });
        }
        return React.createElement("div", { className: actionsClasses }, actions);
    }
    shouldShowCloseIcon() {
        return (!this.props.autoClosing || this.props.closeAfterCancel) && !this.props.handleCloseOutside && !this.state.showCloseDialog && !this.state.restartAppRequired &&
            (this.state.done || this.state.canBeCancelled !== types_2.eProgressCanBeCancelled.no);
    }
    closeDialog() {
        this.props.close({ resultType: this.state.success ? types_1.eDialogResult.ok : types_1.eDialogResult.error });
    }
    onClose(_) {
        this.closeDialog();
    }
    onBeforeClose() {
        if (this.state.success) {
            tour_1.tourService.handleDrawerAction(types_3.eDrawerActionPhase.eComplete);
        }
        else {
            tour_1.tourService.stopTour();
        }
    }
    onCancelClick(_) {
        if (this.state.done) {
            this.closeDialog();
        }
        else {
            this.setState({ showCloseDialog: true });
        }
    }
    async onRestartClick(_) {
        if (this.state.restartAppRequired) {
            this.closeDialog();
        }
        else {
            shutdown_1.shutdownService.unregister(this.closeWindowCheck);
            await (0, utils_1.sleep)(WAIT_TO_CLOSE);
            await osService_1.osService.reboot(true);
        }
    }
    onKeyDown(e) {
        if (e.key === keyNames_1.keyNames.escape && this.shouldShowCloseIcon()) {
            this.onCancelClick();
        }
    }
    onProgress(progress) {
        logger_1.logger.verbose("Progress::onProgress", progress);
        let percentage = this.state.percentage;
        let isCloseDialogOpen = this.state.showCloseDialog;
        let canBeCancelled = this.state.canBeCancelled;
        if (percentage < progress.progress && progress.progress >= 0) {
            percentage = Math.min(progress.progress, 100);
        }
        if ((progress?.canBeCancelled ?? canBeCancelled) !== canBeCancelled) {
            canBeCancelled = progress.canBeCancelled;
            if (canBeCancelled === types_2.eProgressCanBeCancelled.no) {
                isCloseDialogOpen = false;
            }
        }
        if (this.iconProgressBar && !this.state.done) {
            appProgressReporter_1.appProgressReporter.onProgress.notify({ ...progress, progress: percentage });
        }
        this.setState({
            description: progress.description,
            title: progress.title,
            subTitle: progress.subTitle || "",
            addendum: progress.addendum || "",
            indecisive: progress.progress < 0,
            percentage: percentage,
            showCloseDialog: isCloseDialogOpen,
            canBeCancelled: canBeCancelled
        });
    }
    onDone(progressDone) {
        logger_1.logger.verbose("Progress::onDone", this.state, progressDone);
        let autoClose = !progressDone.restartRequired &&
            (this.props.autoClosing === common_1.eAutoClosing.all || (this.props.autoClosing === common_1.eAutoClosing.success && progressDone.success));
        if (this.iconProgressBar) {
            appProgressReporter_1.appProgressReporter.onDone.notify(progressDone);
        }
        if (progressDone.success && autoClose) {
            this.closeDialog();
        }
        else if (progressDone.success) {
            this.setState({
                title: progressDone.title,
                description: progressDone.description,
                percentage: 100,
                indecisive: false,
                done: true,
                success: true,
                restartRequired: !!progressDone.restartRequired
            });
        }
        else {
            this.lastCaughtError = progressDone.error;
            if (progressDone.description === common_2.SESSION_INVALID_EXCEPTION) {
                progressDone = { ...progressDone, description: translation_1.translation.PROGRESS__SESSION_EXPIRED_DESCRIPTION };
            }
            this.setState({
                title: progressDone.title,
                description: progressDone.description || (progressDone.error && progressDone.error.message) || "",
                done: true,
                success: false
            });
        }
    }
    closeWindowCheck() {
        let canClose = this.state.done;
        if (!canClose) {
            (0, lodash_1.defer)(() => this.setState({ showCloseDialog: true, callingForCancel: types_2.eProgressWhoIsCallingForCancel.window }));
        }
        return canClose;
    }
    async onConfirmedCancel(_) {
        if (!this.progressReporterWithRestartRequired) {
            return;
        }
        this.progressReporterWithRestartRequired.onCancelRequest.notify({ reason: types_2.eProgressCancelReason.eAbortedByUser });
        this.setState({ showCloseDialog: false });
        if (this.state.callingForCancel == types_2.eProgressWhoIsCallingForCancel.window) {
            shutdown_1.shutdownService.unregister(this.closeWindowCheck);
            await (0, utils_1.sleep)(WAIT_TO_CLOSE);
            await osService_1.osService.closeApp(false);
        }
    }
    onAbortCancel(_) {
        this.setState({ showCloseDialog: false, callingForCancel: types_2.eProgressWhoIsCallingForCancel.progress });
    }
    async onCloseCentralClick(_) {
        await osService_1.osService.closeApp(false);
    }
    async onSupportClick(_) {
        if (!this.progressReporterWithRestartRequired) {
            return;
        }
        tour_1.tourService.stopTour();
        await openExternal_1.openExternal.open(this.progressReporterWithRestartRequired.support.getUriFromError(this.lastCaughtError));
    }
    updateScreenReaderPrefix() {
        if (!this.state.showCloseDialog) {
            this.setState({ screenReaderPrefix: `${this.state.title}. ${this.state.percentage?.toFixed(0)}%` });
        }
    }
    processDescription(description) {
        let result;
        if (DESCRIPTION_REGEX.test(description)) {
            let resultArray = description.split(DESCRIPTION_REGEX);
            let link = resultArray[1].startsWith("action:") ? this.generateActionLink(resultArray[1], resultArray[2])
                : React.createElement(externalLink_1.ExternalLink, { uri: resultArray[1], description: resultArray[2] });
            result = React.createElement("span", { className: "extended" },
                resultArray[0] ?? "",
                " ",
                link,
                resultArray[3] ?? "");
        }
        else {
            result = (0, utils_1.limitStringLines)(description, 2);
            if (description.indexOf("\n") !== -1) {
                result = React.createElement("span", { className: "extended" }, result);
            }
        }
        return result;
    }
    closeOnRemoteRequest() {
        if (this.state.success) {
            this.closeDialog();
        }
    }
    generateActionLink(action, description) {
        let actionType = action.split(":")[1];
        let actionFunc;
        switch (actionType) {
            case "clearCache":
                actionFunc = () => {
                    this.props.close({ resultType: types_1.eDialogResult.error });
                    setTimeout(() => session_1.session.cleanup(true), DIALOG_CLOSE_MS);
                };
                break;
            default:
                actionFunc = () => { };
        }
        return React.createElement("a", { draggable: false, href: "#", onClick: actionFunc, "aria-label": description, className: "hotspotItem" }, description);
    }
}
exports.Progress = Progress;
__decorate([
    componentDecorators_1.stopEvent
], Progress.prototype, "onClose", null);
__decorate([
    decorators_1.bind
], Progress.prototype, "onBeforeClose", null);
__decorate([
    componentDecorators_1.stopEvent
], Progress.prototype, "onCancelClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Progress.prototype, "onRestartClick", null);
__decorate([
    decorators_1.bind,
    componentDecorators_1.stopEvent
], Progress.prototype, "onKeyDown", null);
__decorate([
    decorators_1.bind
], Progress.prototype, "onProgress", null);
__decorate([
    decorators_1.bind
], Progress.prototype, "onDone", null);
__decorate([
    decorators_1.bind
], Progress.prototype, "closeWindowCheck", null);
__decorate([
    componentDecorators_1.stopEvent
], Progress.prototype, "onConfirmedCancel", null);
__decorate([
    componentDecorators_1.stopEvent
], Progress.prototype, "onAbortCancel", null);
__decorate([
    componentDecorators_1.stopEvent
], Progress.prototype, "onCloseCentralClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Progress.prototype, "onSupportClick", null);
__decorate([
    decorators_1.bind
], Progress.prototype, "closeOnRemoteRequest", null);
