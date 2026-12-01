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
exports.ExternalLogin = void 0;
const React = __importStar(require("react"));
const classnames_1 = __importDefault(require("classnames"));
const types_1 = require("../../services/dialog/types");
const types_2 = require("../../session/types");
const utils_1 = require("../../services/utils");
const translation_1 = require("../../services/translation/translation");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const componentDecorators_1 = require("../shared/componentDecorators");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const externalLink_1 = require("../shared/links/externalLink");
const spinner_1 = __importDefault(require("../shared/icons/spinner"));
const HINT_INTERVAL = 15 * 1000;
const SHOW_LOADER_PROGRESS = [types_2.eTokenBaseLoginProgress.tokenVerified, types_2.eTokenBaseLoginProgress.tokenReceived];
class ExternalLogin extends React.Component {
    constructor(props) {
        super(props);
        this.hintTimer = 0;
        this.currentLoginPromise = null;
        this.onProgressListenerID = 0;
        this.state = {
            assistanceMessageStep: eAssistanceMessageStep.none,
            loginProgress: types_2.eTokenBaseLoginProgress.pending,
            loginToken: null
        };
    }
    componentDidMount() {
        this.currentLoginPromise = this.generateLoginPromise();
        this.currentLoginPromise.then(r => {
            if (r.success) {
                this.props.close({ resultType: types_1.eDialogResult.ok, resultObject: r });
            }
            else {
                this.currentLoginPromise && this.setState({ ...this.state, errorMessage: r.errorMessage });
            }
        })
            .catch(e => {
            this.currentLoginPromise && this.setState({ ...this.state, errorMessage: e.toString() });
        });
        this.hintTimer = setInterval(() => {
            if (!this.hintTimer || this.state.errorMessage || this.state.assistanceMessageStep === eAssistanceMessageStep.linkToLoginArticle) {
                return;
            }
            this.setState({ ...this.state, assistanceMessageStep: this.state.assistanceMessageStep + 1 });
        }, HINT_INTERVAL);
        this.onProgressListenerID = this.props.loginBehaviour?.onProgress.subscribe(p => this.onProgress(p));
        this.setState({ ...this.state, loginToken: this.props.loginBehaviour?.getTokenBasedUrl() });
    }
    componentWillUnmount() {
        this.hintTimer && clearInterval(this.hintTimer);
        this.onProgressListenerID && this.props.loginBehaviour?.onProgress.unsubscribeByID(this.onProgressListenerID);
        this.currentLoginPromise?.cancel?.();
        this.currentLoginPromise = null;
    }
    render() {
        let content = [];
        if (!!this.state.errorMessage) {
            let screenReaderMessage = (0, utils_1.stringFormat)(translation_1.translation.LOGIN__ERROR__ACCESSIBILITY_MESSAGE, this.state.errorMessage);
            content.push(React.createElement("label", { key: "title", className: "title", "aria-hidden": true }, translation_1.translation.LOGIN__ERROR__TITLE), React.createElement("label", { key: "message", className: "error message", "aria-hidden": true }, this.state.errorMessage), React.createElement("label", { key: "assistanceMessage", className: "assistance message", "aria-hidden": true },
                translation_1.translation.LOGIN__ERROR__ASSISTANCE_MESSAGE_1,
                React.createElement(externalLink_1.MemoizedExternalLink, { className: "troubleshoot", description: translation_1.translation.LOGIN__THIS_ARTICLE__LINK, uri: wavesData_1.wavesData.loginHelpLink }),
                translation_1.translation.LOGIN__ERROR__ASSISTANCE_MESSAGE_2,
                React.createElement(externalLink_1.MemoizedExternalLink, { className: "contactSupportLink", description: translation_1.translation.LOGIN__ERROR__SUPPORT_LINK, uri: wavesData_1.wavesData.loginContactSupport }),
                translation_1.translation.LOGIN__ERROR__ASSISTANCE_MESSAGE_3), React.createElement("button", { key: "close", autoFocus: true, className: "close", "aria-label": screenReaderMessage, onClick: e => this.onCloseClick(e) }, translation_1.translation.LOGIN__ERROR__CLOSE_BUTTON));
        }
        else if (SHOW_LOADER_PROGRESS.includes(this.state.loginProgress)) {
            content.push(React.createElement(spinner_1.default, null), React.createElement("label", { className: "message" }, translation_1.translation.LOGIN__SIGNING_IN__MESSAGE));
        }
        else {
            let appName = appInformationService_1.appInformationService.name;
            let renderedOpenLink = false;
            switch (this.state.assistanceMessageStep) {
                case eAssistanceMessageStep.linkToLoginArticle:
                    content.unshift(React.createElement("hr", null), React.createElement("label", { key: eAssistanceMessageStep[eAssistanceMessageStep.linkToLoginArticle], className: "message" },
                        translation_1.translation.LOGIN__NONE_OF_THE_ABOVE_WORKED__ASSISTANCE_MESSAGE_1,
                        React.createElement(externalLink_1.MemoizedExternalLink, { className: eAssistanceMessageStep[eAssistanceMessageStep.linkToLoginArticle], uri: wavesData_1.wavesData.loginHelpLink, description: translation_1.translation.LOGIN__THIS_ARTICLE__LINK }),
                        translation_1.translation.LOGIN__NONE_OF_THE_ABOVE_WORKED__ASSISTANCE_MESSAGE_2));
                case eAssistanceMessageStep.hintCopyLink:
                    content.unshift(React.createElement("hr", null), React.createElement("label", { key: eAssistanceMessageStep[eAssistanceMessageStep.hintCopyLink], className: "message" },
                        translation_1.translation.LOGIN__BROWSER_DIDNT_OPEN__ASSISTANCE_MESSAGE,
                        React.createElement("button", { className: "nondescript", onClick: e => this.onCopyLinkClick(e), "aria-label": translation_1.translation.LOGIN__COPY_LINK__BUTTON }, translation_1.translation.LOGIN__COPY_LINK__BUTTON),
                        translation_1.translation.LOGIN__WILL_BE_COPIED_CLIPBOARD__ASSISTANCE_MESSAGE));
                case eAssistanceMessageStep.hintOpenBrowser:
                    renderedOpenLink = true;
                    content.unshift(React.createElement("hr", null), React.createElement("label", { key: eAssistanceMessageStep[eAssistanceMessageStep.hintOpenBrowser], className: "message" },
                        (0, utils_1.stringFormat)(translation_1.translation.LOGIN__CHECK_BROWSER__ASSISTANCE_MESSAGE, appName),
                        this.renderOpenBrowserButton(false, appName),
                        (0, utils_1.stringFormat)(translation_1.translation.LOGIN__LAUNCH_BROWSER_AGAIN__ASSISTANCE_MESSAGE, appName)));
                case eAssistanceMessageStep.none:
                    content.unshift(React.createElement("label", { key: eAssistanceMessageStep[eAssistanceMessageStep.none], className: "message" }, (0, utils_1.stringFormat)(translation_1.translation.LOGIN__EXPLANATION__ASSISTANCE_MESSAGE, appName)));
                default:
                    break;
            }
            let titleClassNames = (0, classnames_1.default)("title", { hidden: content.length > 1 });
            content.unshift(React.createElement("label", { key: "title", className: titleClassNames }, translation_1.translation.LOGIN__HI__TITLE));
            if (!renderedOpenLink) {
                content.push(this.renderOpenBrowserButton(true, appName));
            }
        }
        return React.createElement("div", { className: "externalLogin", "aria-live": "polite", "aria-relevant": "text additions", "data-login-token": this.state.loginToken }, ...content);
    }
    renderOpenBrowserButton(screenReaderOnly, appName) {
        let classes = (0, classnames_1.default)({ screenReaderOnly, nondescript: true });
        let screenReaderMessage = screenReaderOnly ? (0, utils_1.stringFormat)(translation_1.translation.LOGIN__MAIN_DIALOG__ACCESSIBILITY_MESSAGE, appName)
            : translation_1.translation.LOGIN__OPEN_BROWSER__LINK;
        return React.createElement("button", { className: classes, type: "button", "aria-label": screenReaderMessage, autoFocus: true, onClick: e => this.onOpenBrowserClick(e) }, translation_1.translation.LOGIN__OPEN_BROWSER__LINK);
    }
    generateLoginPromise() {
        return this.props.loginBehaviour.login({ username: '', password: '' });
    }
    async onOpenBrowserClick(_) {
        let url = this.props.loginBehaviour?.getTokenBasedUrl();
        if (!url) {
            return;
        }
        await this.props.loginBehaviour?.openBrowser();
    }
    async onCopyLinkClick(_) {
        let url = this.props.loginBehaviour?.getTokenBasedUrl();
        if (!url) {
            return;
        }
        await navigator.clipboard.writeText(url);
    }
    onCloseClick(_) {
        this.props.close({ resultType: types_1.eDialogResult.cancel, resultObject: null });
    }
    onProgress(progress) {
        if (progress.progress === types_2.eTokenBaseLoginProgress.failed) {
            setTimeout(() => {
                if (!this.currentLoginPromise) {
                    return;
                }
                this.setState({ ...this.state, errorMessage: progress.errorMessage });
            });
        }
        else {
            this.setState({ ...this.state, loginProgress: progress.progress });
        }
    }
}
exports.ExternalLogin = ExternalLogin;
__decorate([
    componentDecorators_1.stopEvent
], ExternalLogin.prototype, "onOpenBrowserClick", null);
__decorate([
    componentDecorators_1.stopEvent
], ExternalLogin.prototype, "onCopyLinkClick", null);
__decorate([
    componentDecorators_1.stopEvent
], ExternalLogin.prototype, "onCloseClick", null);
var eAssistanceMessageStep;
(function (eAssistanceMessageStep) {
    eAssistanceMessageStep[eAssistanceMessageStep["none"] = 0] = "none";
    eAssistanceMessageStep[eAssistanceMessageStep["hintOpenBrowser"] = 1] = "hintOpenBrowser";
    eAssistanceMessageStep[eAssistanceMessageStep["hintCopyLink"] = 2] = "hintCopyLink";
    eAssistanceMessageStep[eAssistanceMessageStep["linkToLoginArticle"] = 3] = "linkToLoginArticle";
})(eAssistanceMessageStep || (eAssistanceMessageStep = {}));
