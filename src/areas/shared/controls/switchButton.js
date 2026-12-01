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
const utils_1 = require("../../../services/utils");
const common_1 = require("../common");
const keyNames_1 = require("../keyNames");
const SwitchButton = (props) => {
    let { id, checked, caption, onChange, className, disabled, accessibility, children, tabstopSlider, ...other } = { ...props };
    let ariaCheckboxProps = { tabIndex: common_1.TAB_INDEX_AUTO, role: "checkbox", "aria-checked": checked };
    let sliderProps = tabstopSlider
        ? { ...ariaCheckboxProps, "aria-labelledby": id }
        : { "aria-hidden": true };
    let captionNode = tabstopSlider ? React.createElement("span", { "aria-hidden": "true" }, caption) : caption;
    id = (0, utils_1.getOnlyAlphanumeric)(id);
    let onKeyUp = (e) => {
        if (!props.onChange || disabled) {
            return;
        }
        if (e.key === keyNames_1.keyNames.space || e.key === keyNames_1.keyNames.enter) {
            e?.stopPropagation();
            e?.preventDefault();
            props.onChange(!props.checked);
        }
    };
    return React.createElement("label", { className: `switch ${disabled ? 'disabled' : ""} ${className || ""}`, ...(tabstopSlider ? {} : ariaCheckboxProps), htmlFor: id, onKeyUp: e => onKeyUp(e) },
        captionNode,
        children,
        React.createElement("input", { id: id, type: "checkbox", checked: props.checked, tabIndex: common_1.TAB_INDEX_IGNORE, onChange: e => onClick(e, props.onChange, props.disabled), "aria-label": accessibility?.label, "aria-labelledby": accessibility?.labelledBy, "aria-describedby": accessibility?.ariaDescribedBy, "aria-hidden": accessibility?.hidden, "aria-disabled": disabled, ...other }),
        React.createElement("span", { className: "slider", ...sliderProps }));
};
function onClick(e, onChange, disabled) {
    if (!disabled && onChange !== undefined) {
        onChange(e.currentTarget.checked);
    }
}
exports.default = SwitchButton;
