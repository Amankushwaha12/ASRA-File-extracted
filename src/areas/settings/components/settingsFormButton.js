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
const tooltip_1 = require("../../shared/controls/tooltip");
const utils_1 = require("../../../services/utils");
const translation_1 = require("../../../services/translation/translation");
let formButtonIDCounter = 0;
const SettingsFormButton = (props) => {
    let id = ++formButtonIDCounter;
    let lblID = `rowSetting${id}`;
    return React.createElement("div", { className: `row ${props.className}` },
        React.createElement("label", { className: "caption", id: lblID, "aria-hidden": true },
            props.caption,
            props.subCaption && React.createElement("span", { className: "subCaption", "aria-hidden": true }, props.subCaption),
            props.tooltip && React.createElement(tooltip_1.Tooltip, { text: props.tooltip })),
        React.createElement("button", { type: "button", onClick: e => props.onClick(e), disabled: props.disabled, className: "nondescript", "aria-labelledby": lblID, "aria-roledescription": (0, utils_1.stringFormat)(translation_1.translation.SETTINGS__FORM_BUTTON__ACCESSIBILITY, props.buttonCaption) }, props.buttonCaption),
        props.children);
};
exports.default = SettingsFormButton;
