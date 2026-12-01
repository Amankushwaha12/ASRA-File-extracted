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
const React = __importStar(require("react"));
const classnames_1 = __importDefault(require("classnames"));
const session_1 = require("../../../session/session");
const translation_1 = require("../../../services/translation/translation");
const common_1 = require("../common");
const LoginButton = (props) => {
    const buttonRef = React.useRef(null);
    let { className, autofocus, accessibility, onClick, onLoginComplete, ...others } = props;
    if (autofocus) {
        React.useEffect(() => {
            setTimeout(() => buttonRef?.current?.focus(), common_1.FOCUS_MS);
        });
    }
    onClick ||= (_) => session_1.session.login().then(() => onLoginComplete?.());
    let offline = false;
    let classes = (0, classnames_1.default)("login actionButton", className, { disabled: offline });
    return React.createElement("button", { className: classes, "aria-label": accessibility?.label || translation_1.translation.WELCOME_AND_LOGIN__LOGIN_TITLE__ACCESSIBILITY, "aria-describedby": accessibility?.ariaDescribedBy, "aria-disabled": offline, autoFocus: props.autofocus, onClick: e => !offline && onClick(e), ref: buttonRef, ...others }, translation_1.translation.WELCOME_AND_LOGIN__LOGIN_CAPTION);
};
exports.default = LoginButton;
