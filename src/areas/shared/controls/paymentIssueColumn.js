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
const translation_1 = require("../../../services/translation/translation");
const externalLink_1 = require("../links/externalLink");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const lodash_1 = require("lodash");
const types_1 = require("../../../services/analytics/types");
const PaymentIssueColumn = props => {
    const serialNumber = props.license.serialNumber || props.license.product.licenses.find(l => l.id === props.license.id)?.serialNumber;
    const events = {
        ga: [{
                eventName: types_1.eAnalyticsEvents.changePaymentMethodClick,
                parameters: {
                    "serial": serialNumber || "N/A",
                    "orderID": props.license.cmsOrderID?.toString() || "N/A"
                }
            }]
    };
    let errorLabelId = (0, lodash_1.uniqueId)("lblError");
    return React.createElement("span", { className: "paymentIssue" },
        React.createElement("label", { id: errorLabelId, className: "error" }, translation_1.translation.SUBSCRIPTION__PAYMENT_ISSUE__TITLE),
        React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.SUBSCRIPTION__PAYMENT_ISSUE__LINK, uri: wavesData_1.wavesData.changePaymentMethod(props.license.cmsOrderID), accessibility: { label: translation_1.translation.SUBSCRIPTION__PAYMENT_ISSUE__LINK, labelledBy: errorLabelId }, analyticsEvents: events }));
};
exports.default = PaymentIssueColumn;
