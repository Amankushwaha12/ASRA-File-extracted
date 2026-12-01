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
const translation_1 = require("../../../services/translation/translation");
const themeContext_1 = require("../../contexts/themeContext");
const imageIcon_1 = require("../icons/imageIcon");
const tooltip_1 = require("../controls/tooltip");
const classnames_1 = __importDefault(require("classnames"));
const InstallStatus = (props) => {
    let theme = React.useContext(themeContext_1.ThemeContext);
    let content;
    if (props.relatedVersion) {
        let warning = !props.unlocked;
        let cssClass = (0, classnames_1.default)("relatedVersion", { warning });
        let text = `V${props.relatedVersion}`;
        content = React.createElement("span", { className: cssClass }, (warning)
            ? React.createElement(tooltip_1.Tooltip, { text: translation_1.translation.PRODUCTS__HIGHER_LICENSE_VERSION_REQUIRED, trigger: text })
            : text);
    }
    else if (props.partial) {
        let check = React.createElement(imageIcon_1.MemoizedIcon, { className: "partial", imageUri: `controls/${theme}/check-mark-partial.svg`, altText: translation_1.translation.PRODUCTS__PART_INSTALLED_TITLE });
        content = React.createElement(tooltip_1.Tooltip, { text: translation_1.translation.PRODUCTS__BUNDLE_PARTIALLY_INSTALLED, trigger: check });
    }
    else {
        content = props.installed ?
            React.createElement(imageIcon_1.MemoizedIcon, { imageUri: `controls/${theme}/check-mark-enable.svg`, altText: translation_1.translation.PRODUCTS__INSTALLED_TITLE }) :
            React.createElement(imageIcon_1.MemoizedIcon, { imageUri: `controls/${theme}/line-disable.svg` });
    }
    return React.createElement("div", { className: "installStatus", "aria-hidden": true }, content);
};
exports.default = React.memo(InstallStatus);
