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
exports.Login = void 0;
const React = __importStar(require("react"));
const classnames_1 = __importDefault(require("classnames"));
const logger_1 = require("../../services/log/logger");
const types_1 = require("../../services/dialog/types");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const osService_1 = require("../../services/os/osService");
const types_2 = require("../../services/os/types");
const componentDecorators_1 = require("../shared/componentDecorators");
const translation_1 = require("../../services/translation/translation");
const types_3 = require("../../services/types");
const roundedCheckbox_1 = require("../shared/controls/roundedCheckbox");
const openExternal_1 = require("../../services/externalProcess/openExternal");
const keyNames_1 = require("../shared/keyNames");
const types_4 = require("../../services/network/types");
const onlineStatusContext_1 = require("../contexts/onlineStatusContext");
const common_1 = require("../shared/common");
const imageIcon_1 = require("../shared/icons/imageIcon");
const spinner_1 = __importDefault(require("../shared/icons/spinner"));
const MAX_LENGTH = 100;
const START_OF_TAB_INDEX = 2;
const LOGIN_BUTTON_TAB_INDEX = 1;
class Login extends React.Component {
    constructor(props) {
        super(props);
        this.userNameFieldRef = React.createRef();
        this.passwordFieldRef = React.createRef();
        this.loginButtonRef = React.createRef();
        this.delayedFocusTimer = null;
        this.state = { step: eLoginStep.new, persist: false };
    }
    render() {
        let content;
        if (this.context === types_4.eOnlineStatus.noNetwork) {
            content = Login.getNoNetworkContent();
        }
        else if (this.state.step === eLoginStep.validation) {
            content = Login.getValidationContent();
        }
        else {
            content = this.renderLoginForm();
        }
        return React.createElement("div", { className: "loginFormWrapper" }, content);
    }
    async componentDidMount() {
        this.delayedFocusOnUserName();
    }
    componentWillUnmount() {
        this.clearDelayedFocusTimer();
    }
    componentDidUpdate() {
        if (this.state.step === eLoginStep.new) {
            this.delayedFocusOnUserName();
        }
    }
    static getValidationContent() {
        return React.createElement("div", { className: "inValidation" },
            React.createElement(spinner_1.default, null));
    }
    static getNoNetworkContent() {
        return React.createElement(React.Fragment, null,
            React.createElement(imageIcon_1.MemoizedIcon, { key: "icon", className: "dialogIcon", imageUri: "dialogs/offline.svg" }),
            React.createElement("label", { className: "title", role: "alert", "aria-atomic": true }, translation_1.translation.LOGIN_FORM__NO_NETWORK__TITLE),
            React.createElement("label", { className: "message", role: "alert", "aria-atomic": true }, translation_1.translation.LOGIN_FORM__PLEASE_CONNECT_IN_ORDER_TO_LOG_IN__MESSAGE));
    }
    renderLoginForm() {
        let userNameID = "teUserName";
        let passwordID = "tePassword";
        let loginID = "btnLogin";
        let currentTabIndex = START_OF_TAB_INDEX;
        let loginDisabled = !this.state.username || !this.state.password;
        return React.createElement("form", { action: "", onSubmit: e => Login.onSubmit(e) },
            React.createElement("div", { className: "field" },
                React.createElement("input", { type: "text", id: userNameID, tabIndex: currentTabIndex++, placeholder: translation_1.translation.LOGIN_FORM__USERNAME_PLACE_HOLDER, defaultValue: this.state.username, onChange: e => this.onUserNameChanged(e), maxLength: MAX_LENGTH, ref: this.userNameFieldRef, "aria-required": true }),
                React.createElement("label", { htmlFor: userNameID, "aria-hidden": true }, translation_1.translation.LOGIN_FORM__USERNAME_TITLE)),
            React.createElement("div", { className: "field" },
                React.createElement("input", { type: "password", id: passwordID, tabIndex: currentTabIndex++, placeholder: translation_1.translation.LOGIN_FORM__PASSWORD_PLACE_HOLDER, defaultValue: this.state.password, onChange: e => this.onPasswordChanged(e), maxLength: MAX_LENGTH, onFocus: e => this.onPasswordEnter(e), ref: this.passwordFieldRef, onKeyUp: e => this.onPasswordKeyUp(e), "aria-required": true }),
                React.createElement("label", { htmlFor: passwordID, "aria-hidden": true }, translation_1.translation.LOGIN_FORM__PASSWORD_TITLE),
                React.createElement("label", { className: "caps", "aria-hidden": "true" }, "CAPS")),
            this.renderValidationResult(),
            React.createElement("div", { className: "field auxiliary" },
                React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: this.state.persist, caption: translation_1.translation.LOGIN_FORM__REMEMBER_ME_TITLE, onClick: () => this.onRememberMeChanged(), dontHandleEnterKeyDown: true, focus: { ...{ tabIndex: currentTabIndex++ } } }),
                React.createElement("a", { href: "#", tabIndex: currentTabIndex++, onClick: () => openExternal_1.openExternal.open(wavesData_1.wavesData.loginForgotPassword) }, translation_1.translation.LOGIN_FORM__FORGOT_PASSWORD_TITLE)),
            React.createElement("div", { className: "field actions" },
                React.createElement("button", { id: loginID, type: "submit", className: "large", ref: this.loginButtonRef, tabIndex: LOGIN_BUTTON_TAB_INDEX, onClick: e => this.onLoginClick(e), disabled: loginDisabled }, translation_1.translation.WELCOME_AND_LOGIN__LOGIN_CAPTION)));
    }
    renderValidationResult() {
        let hasMessage = this.state.step === eLoginStep.validationFailed && this.state.validationResult;
        return React.createElement("div", { className: (0, classnames_1.default)("field", "validation", { hasMessage }) },
            React.createElement("label", { className: "validationMessage", "aria-atomic": true, role: "alert" }, this.state.validationResult));
    }
    onUserNameChanged(e) {
        this.setState({
            ...this.state,
            username: e.currentTarget.value,
            step: eLoginStep.modified
        });
    }
    onPasswordChanged(e) {
        this.setState({
            ...this.state,
            password: e.currentTarget.value,
            step: eLoginStep.modified
        });
    }
    async onPasswordKeyUp(e) {
        if (osService_1.osService.osType === types_2.eOSType.mac || !this.passwordFieldRef) {
            return;
        }
        if (e.key === keyNames_1.keyNames.capsLock) {
            if (this.passwordFieldRef.current) {
                this.passwordFieldRef.current.classList.toggle("caps");
            }
            return;
        }
        else if (!e.shiftKey && (e.key.toLowerCase() !== e.key.toUpperCase())) {
            if (this.passwordFieldRef.current) {
                this.passwordFieldRef.current.classList.toggle("caps", e.key.toUpperCase() === e.key);
            }
        }
    }
    onPasswordEnter(_) {
        if (osService_1.osService.osType === types_2.eOSType.mac || !this.passwordFieldRef) {
            return;
        }
    }
    async onLoginClick(_) {
        if (!this.props.loginBehaviour) {
            logger_1.logger.error("Login::onLoginClick login was called but no login behaviour");
            return;
        }
        this.setState({
            ...this.state,
            step: eLoginStep.validation
        });
        try {
            let loginResult = await this.props.loginBehaviour.login({
                username: this.state.username || "",
                password: this.state.password || ""
            });
            if (loginResult.success && loginResult.sessionData) {
                this.onLoginCompleted({ ...loginResult, persist: loginResult.persist && this.state.persist });
            }
            else {
                this.onLoginError(loginResult.errorMessage);
            }
        }
        catch (e) {
            this.onLoginError(e);
        }
    }
    onLoginCompleted(result) {
        this.props.close({ resultType: types_1.eDialogResult.ok, resultObject: result });
    }
    onLoginError(loginFailed) {
        logger_1.logger.error("Login::onLoginError", loginFailed);
        this.setState({
            ...this.state,
            password: "",
            step: eLoginStep.validationFailed,
            validationResult: types_3.CentralError.parse(loginFailed).message
        }, () => this.passwordFieldRef.current?.focus());
    }
    onRememberMeChanged() {
        this.setRememberMe(!this.state.persist);
    }
    setRememberMe(rememberMe) {
        this.setState({
            ...this.state,
            persist: rememberMe,
            step: eLoginStep.modified
        });
    }
    delayedFocusOnUserName() {
        if (this.userNameFieldRef.current) {
            this.clearDelayedFocusTimer();
            this.delayedFocusTimer = setTimeout(() => this.userNameFieldRef.current ? this.userNameFieldRef.current.focus() : null, common_1.FOCUS_MS);
        }
    }
    clearDelayedFocusTimer() {
        if (this.delayedFocusTimer) {
            clearTimeout(this.delayedFocusTimer);
            this.delayedFocusTimer = null;
        }
    }
    static onSubmit(_eventArgs) {
        logger_1.logger.verbose("Login::onSubmit was called");
    }
}
exports.Login = Login;
Login.contextType = onlineStatusContext_1.OnlineStatusContext;
__decorate([
    componentDecorators_1.stopEvent
], Login.prototype, "onUserNameChanged", null);
__decorate([
    componentDecorators_1.stopEvent
], Login.prototype, "onPasswordChanged", null);
__decorate([
    componentDecorators_1.stopEvent
], Login.prototype, "onPasswordEnter", null);
__decorate([
    componentDecorators_1.stopEvent
], Login.prototype, "onLoginClick", null);
__decorate([
    componentDecorators_1.stopEvent
], Login, "onSubmit", null);
var eLoginStep;
(function (eLoginStep) {
    eLoginStep[eLoginStep["new"] = 0] = "new";
    eLoginStep[eLoginStep["modified"] = 1] = "modified";
    eLoginStep[eLoginStep["validation"] = 2] = "validation";
    eLoginStep[eLoginStep["validationFailed"] = 3] = "validationFailed";
})(eLoginStep || (eLoginStep = {}));
