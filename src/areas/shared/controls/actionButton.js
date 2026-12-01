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
const react_1 = require("react");
const common_1 = require("../common");
const onlineStatusContext_1 = require("../../contexts/onlineStatusContext");
const utils_1 = require("../../../services/utils");
const translation_1 = require("../../../services/translation/translation");
const ActionButton = (props) => {
    let onlineStatus = (0, react_1.useContext)(onlineStatusContext_1.OnlineStatusContext);
    let { classNames, caption, disabled, requiresNetworkStatus, ariaLabelDisabled, onAction, ...others } = props;
    let online = requiresNetworkStatus.includes(onlineStatus);
    disabled = disabled || !online;
    let ariaProps = {};
    ariaLabelDisabled = props.disabled ? ariaLabelDisabled :
        (0, utils_1.stringFormat)(translation_1.translation.GENERAL__NOTICE__NO_NETWORK__ACCESSIBILITY, props.caption);
    if (disabled) {
        ariaProps = { "aria-disabled": true, "aria-label": ariaLabelDisabled };
    }
    return React.createElement("button", { className: `actionButton ${props.classNames} ${disabled ? 'disabled' : ''}`, type: "button", "data-name": props.caption, tabIndex: common_1.TAB_INDEX_AUTO, id: props.id, onClick: (e) => online && props.onAction(e), ...ariaProps, ...others }, props.caption);
};
exports.default = ActionButton;
