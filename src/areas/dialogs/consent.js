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
exports.Consent = void 0;
const React = __importStar(require("react"));
const types_1 = require("../../services/dialog/types");
const translation_1 = require("../../services/translation/translation");
const types_2 = require("../../session/behaviours/types");
const externalLink_1 = require("../shared/links/externalLink");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const themeContext_1 = require("../contexts/themeContext");
const imageIcon_1 = require("../shared/icons/imageIcon");
class Consent extends React.Component {
    constructor(props) {
        super(props);
        this.state = {};
    }
    render() {
        let messageTextOpenParagraph = translation_1.translation.CONSENT_DIALOG__MESSAGE_PART1;
        let explanationAboutTheButtons = translation_1.translation.CONSENT_DIALOG__MESSAGE_PART2;
        let finalTextBeforeFirstLink = translation_1.translation.CONSENT_DIALOG__MESSAGE_PART3;
        let finalTextBeforeSecondLink = translation_1.translation.CONSENT_DIALOG__MESSAGE_PART4;
        let messageTitle = translation_1.translation.CONSENT_DIALOG__TITLE;
        let ariaDescribedBy = "userConsentNeeded";
        return React.createElement(React.Fragment, null,
            React.createElement(imageIcon_1.MemoizedIcon, { className: "icon", imageUri: `logo/${this.context}/waves-logo.svg`, key: "wavesIcon" }),
            React.createElement("label", { className: "title", key: "title", id: "userConsentNeed" }, messageTitle),
            React.createElement("p", { className: "message", key: "messageConsent1", id: ariaDescribedBy }, messageTextOpenParagraph),
            React.createElement("p", { className: "message", key: "messageConsent2", id: ariaDescribedBy }, explanationAboutTheButtons),
            React.createElement("div", { className: "message spacing", key: "messageConsent3", id: ariaDescribedBy },
                finalTextBeforeFirstLink,
                React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.CONSENT_LINK_PRIVACY_POLICY, className: "inlineLink", uri: wavesData_1.wavesData.userConsentPrivacyPolicy, key: "link1" }),
                finalTextBeforeSecondLink,
                React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.CONSENT_LINK_TO_INFO, className: "inlineLink", uri: wavesData_1.wavesData.userConsentUsageDataTracking, key: "link2" }),
                "."),
            React.createElement("div", { className: "buttons", key: "buttons" },
                React.createElement("button", { key: "agree", "aria-describedby": ariaDescribedBy, autoFocus: true, className: "large", onClick: () => this.onConsentClick(types_2.eConsentType.optInApproved, types_1.eDialogResult.ok) }, translation_1.translation.CONSENT_BUTTON_AGREE),
                React.createElement("button", { key: "reject", type: "button", className: `nondescript ${this.context}`, onClick: () => this.onConsentClick(types_2.eConsentType.fullOptOut, types_1.eDialogResult.cancel) }, translation_1.translation.CONSENT_BUTTON_DISABLE_TRACKING)));
    }
    async onConsentClick(consentType, resultType) {
        let resultObject = { consentType: consentType };
        await this.props.close({ resultType: resultType, resultObject: resultObject });
    }
}
exports.Consent = Consent;
Consent.contextType = themeContext_1.ThemeContext;
