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
const notice_1 = __importDefault(require("./notice"));
const react_1 = require("react");
const utils_1 = require("../../../../services/utils");
const translation_1 = require("../../../../services/translation/translation");
const common_1 = require("../common");
const noticeConfirmation_1 = __importDefault(require("./noticeConfirmation"));
const classnames_1 = __importDefault(require("classnames"));
let noticeIDCounter = 0;
const ConfirmationNotice = (props) => {
    let id = ++noticeIDCounter;
    let { type, children, ...otherProps } = { ...props };
    let classes = (0, classnames_1.default)("notice", common_1.eNoticeType[type], { "invalid": type === common_1.eNoticeType.attention && !props.confirmed, "confirmed": props.confirmed, "detailsAlways": props.confirmedDetails });
    let accessibility = {
        label: (0, utils_1.stringFormat)(translation_1.translation.GENERAL__NOTICE__I_UNDERSTAND_TITLE__ACCESSIBILITY, props.caption, props.text ?? "")
    };
    const [choiceIndex, setChoiceIndex] = (0, react_1.useState)(-1);
    const handleConfirmChange = (i) => {
        setChoiceIndex(i);
        props.onConfirmChanged && props.onConfirmChanged(i);
    };
    const confirmations = (props.confirmationOptions || [{ caption: "" }]).map((option, i) => React.createElement(noticeConfirmation_1.default, { id: id, confirmed: !!props.confirmed && choiceIndex === i, caption: option.caption, onConfirmChanged: () => handleConfirmChange(i), accessibility: accessibility, key: option.caption, dataName: translation_1.translation.GENERAL__NOTICE_TITLE, automationRole: option.automationRole }));
    const confirmedDetails = props.confirmedDetails
        ? [React.createElement("div", { className: "noticeDetails" },
                React.createElement("label", { className: "textWithSpaces" }, props.confirmedDetails))]
        : [];
    type = props.confirmed ? (props.warnAlways ? common_1.eNoticeType.warning : common_1.eNoticeType.confirmed) : type;
    return React.createElement(notice_1.default, { ...otherProps, classes: classes, type: type, footer: [...confirmations, ...confirmedDetails] },
        React.createElement("label", { className: "textWithSpaces" }, props.text),
        children);
};
exports.default = ConfirmationNotice;
