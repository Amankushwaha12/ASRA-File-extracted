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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SplashErrorMessage = void 0;
const React = __importStar(require("react"));
const translation_1 = require("../../services/translation/translation");
const externalLink_1 = require("../shared/links/externalLink");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const common_1 = require("../../services/externalProcess/common");
const common_2 = require("../shared/common");
const common_3 = require("./common");
class SplashErrorMessage extends React.Component {
    constructor(props) {
        super(props);
        this.actionButtonRef = React.createRef();
        this.closeButtonRef = React.createRef();
        this.state = {};
    }
    componentDidMount() {
        this.props.autoFocus && setTimeout(() => (this.actionButtonRef.current || this.closeButtonRef.current)?.focus(), common_2.FOCUS_MS);
    }
    render() {
        let messageParts = [
            React.createElement("label", { className: "errorText", key: "text1" }, translation_1.translation.SPLASH__FAILED_TO_START_CENTRAL__MESSAGE),
            translation_1.translation.SPLASH__FAILED_TO_START_CENTRAL__CONTACT_SUPPORT_PRE_TEXT,
            React.createElement(externalLink_1.ExternalLink, { uri: wavesData_1.wavesData.splashScreenPermissionHelpLink, description: translation_1.translation.SPLASH__FAILED_TO_START_CENTRAL__CONTACT_SUPPORT, popupDirection: externalLink_1.ePopupDirection.inlineStart, key: "link" }),
            translation_1.translation.SPLASH__FAILED_TO_START_CENTRAL__CONTACT_SUPPORT_POST_TEXT
        ];
        let ariaLabel = "";
        let showReportAction = true;
        if ([common_1.USER_DID_NOT_GRANT_PERMISSIONS_ERROR,
            translation_1.translation.INSTALLATION__PERMISSION_ISSUE__ASSISTANCE_MESSAGE].includes(this.props.errorMessage || "")) {
            messageParts = [
                React.createElement("label", { className: "errorText", key: "text1" }, translation_1.translation.SPLASH__USER_DIDNT_GRANT_PERMISSIONS__MESSAGE),
                React.createElement(externalLink_1.ExternalLink, { uri: wavesData_1.wavesData.splashScreenErrorContactSupport, description: translation_1.translation.SPLASH__USER_DIDNT_GRANT_PERMISSIONS__CONTACT_SUPPORT_IF_REPEATS, popupDirection: externalLink_1.ePopupDirection.inlineStart, key: "link" })
            ];
            ariaLabel = translation_1.translation.SPLASH__USER_DIDNT_GRANT_PERMISSIONS__MESSAGE;
            showReportAction = false;
        }
        if (this.props.isErrorDuringUpdate) {
            let errorText = this.props.errorMessage || messageParts[0];
            messageParts = [
                React.createElement("label", { className: "errorText", key: "text1" }, errorText),
                React.createElement("br", { key: "br" }),
                React.createElement("label", { className: "preLink", key: "text2" }, translation_1.translation.SPLASH__FAILED_TO_UPDATE__DOWNLOAD_PRE_TEXT),
                React.createElement(externalLink_1.ExternalLink, { uri: wavesData_1.wavesData.autoUpdateDownloadCentral, description: translation_1.translation.SPLASH__FAILED_TO_UPDATE__DOWNLOAD_LINK, popupDirection: externalLink_1.ePopupDirection.inlineStart, key: "link" }),
                React.createElement("label", { className: "postLink", key: "text3" }, translation_1.translation.SPLASH__FAILED_TO_UPDATE__DOWNLOAD_POST_TEXT)
            ];
            ariaLabel = this.getAriaLabel([errorText]);
            showReportAction = false;
        }
        ariaLabel ||= this.getAriaLabel(messageParts);
        return React.createElement("div", { className: "errorWrapper" },
            React.createElement("div", { className: "error", key: "message", "aria-live": "assertive", "aria-atomic": true },
                messageParts,
                React.createElement("span", { "aria-hidden": true }, ".")),
            React.createElement("div", { className: "actions" },
                showReportAction && React.createElement("button", { className: "action", key: "action", onClick: this.props.onGenerateReport, ref: this.actionButtonRef, "aria-label": `${ariaLabel}, ${translation_1.translation.GENERIC__DIALOG__GENERATE_REPORT}`, role: "button" }, translation_1.translation.GENERIC__DIALOG__GENERATE_REPORT),
                React.createElement("button", { className: "action", key: "close", onClick: e => this.props.onCloseClick(e), ref: this.closeButtonRef, "aria-label": `${!showReportAction ? ariaLabel : ''} ${translation_1.translation.GENERIC__DIALOG__CLOSE_TITLE}`, role: "button" }, translation_1.translation.GENERIC__DIALOG__CLOSE_TITLE)));
    }
    getAriaLabel(messageParts) {
        return (0, common_3.getTextFromReactNodes)(messageParts).replace(/\s{2,}/g, ' ');
    }
}
exports.SplashErrorMessage = SplashErrorMessage;
