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
const selectionList_1 = require("../../shared/list/selectionList");
const utils_1 = require("../../../services/utils");
const types_1 = require("../../../services/theme/types");
const translation_1 = require("../../../services/translation/translation");
const tooltip_1 = require("../../shared/controls/tooltip");
const imageIcon_1 = require("../../shared/icons/imageIcon");
const SettingsFormTheme = (props) => {
    let items = [types_1.eThemeCategory.light, types_1.eThemeCategory.dark, types_1.eThemeCategory.system].map(theme => {
        return {
            value: theme,
            selected: props.theme === theme,
            classes: props.theme === theme ? "hotspotItem" : "",
            caption: (0, utils_1.capitalizeFirstLetter)(types_1.eThemeCategory[theme]),
            icon: React.createElement(imageIcon_1.MemoizedIcon, { imageUri: `controls/shared/${theme}.png` }),
            accessibility: {
                label: (0, utils_1.stringFormat)(translation_1.translation.SETTINGS__APPEARANCE_TITLE__ACCESSIBILITY, (0, utils_1.capitalizeFirstLetter)(types_1.eThemeCategory[theme])),
                role: "radio"
            }
        };
    });
    return React.createElement("div", { className: "row theme" },
        React.createElement("label", { className: "caption", "aria-hidden": true },
            translation_1.translation.SETTINGS__APPEARANCE_TITLE,
            React.createElement(tooltip_1.Tooltip, { text: translation_1.translation.SETTINGS__APPEARANCE__TOOLTIP })),
        React.createElement(selectionList_1.SelectionList, { items: items, showCheckboxes: false, accessibility: { role: "radiogroup" }, onSelectionChanged: item => props.onChange(item.value) }));
};
exports.default = SettingsFormTheme;
