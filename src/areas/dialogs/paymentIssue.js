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
const React = __importStar(require("react"));
const types_1 = require("../../services/dialog/types");
const translation_1 = require("../../services/translation/translation");
const externalLink_1 = require("../shared/links/externalLink");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const utils_1 = require("../../services/utils");
const imageIcon_1 = require("../shared/icons/imageIcon");
const simpleDialogButton_1 = require("./simpleDialogButton");
const types_2 = require("../../services/analytics/types");
const session_1 = require("../../session/session");
const PaymentIssue = props => {
    const createAnalyticsEvents = (clicked_element, clicked_text) => ({
        ga: [{
                eventName: types_2.eAnalyticsEvents.paymentPopupClick,
                parameters: { clicked_element, clicked_text }
            }]
    });
    const okEvents = createAnalyticsEvents("btnOK", translation_1.translation.GENERIC__DIALOG__OK_TITLE);
    const changePaymentMethodEvents = createAnalyticsEvents("lnkChangePaymentMethod", translation_1.translation.SUBSCRIPTION__PAYMENT_ISSUE_DIALOG__LINK);
    const onOK = async () => {
        props.close({ resultType: types_1.eDialogResult.ok, resultObject: {} });
        await session_1.session.runAnalyticsEvent(okEvents);
    };
    let label = (0, utils_1.stringFormat)("%s %s%s", translation_1.translation.SUBSCRIPTION__PAYMENT_ISSUE_DIALOG__MESSAGE_1, translation_1.translation.SUBSCRIPTION__PAYMENT_ISSUE_DIALOG__LINK, translation_1.translation.SUBSCRIPTION__PAYMENT_ISSUE_DIALOG__MESSAGE_2);
    return React.createElement(React.Fragment, null,
        React.createElement(imageIcon_1.MemoizedIcon, { imageUri: "dialogs/notice.svg", key: "icon" }),
        React.createElement("label", { className: "title", key: "title" }, translation_1.translation.SUBSCRIPTION__PAYMENT_ISSUE_DIALOG__TITLE),
        React.createElement("label", { className: "message", key: "message" },
            translation_1.translation.SUBSCRIPTION__PAYMENT_ISSUE_DIALOG__MESSAGE_1,
            React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.SUBSCRIPTION__PAYMENT_ISSUE_DIALOG__LINK, uri: wavesData_1.wavesData.changePaymentMethod(props.cmsOrderID || 0), accessibility: { label }, analyticsEvents: changePaymentMethodEvents }),
            translation_1.translation.SUBSCRIPTION__PAYMENT_ISSUE_DIALOG__MESSAGE_2),
        React.createElement("div", { className: "actions", key: "actions" },
            React.createElement(simpleDialogButton_1.SimpleDialogButton, { caption: translation_1.translation.GENERIC__DIALOG__OK_TITLE, onClick: onOK, autoFocus: true })));
};
exports.default = PaymentIssue;
