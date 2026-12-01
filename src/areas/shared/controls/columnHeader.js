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
const classnames_1 = __importDefault(require("classnames"));
const types_1 = require("../types");
const buttonWithHover_1 = require("../icons/buttonWithHover");
const utils_1 = require("../../../services/utils");
const translation_1 = require("../../../services/translation/translation");
const ColumnHeader = (props) => {
    let classes = (0, classnames_1.default)("column", props.className, props.active ? "active" : "hidden", props.sortDirection === types_1.eSortDirection.asc ? "inverted" : "normal");
    let openCloseString = props.sortDirection === types_1.eSortDirection.asc ? "close" : "open";
    let imageUri = `toggle-${openCloseString}.svg`;
    let hoverImageUri = `toggle-${openCloseString}-hover.svg`;
    let ariaSort = "none";
    if (props.active) {
        ariaSort = props.sortDirection === types_1.eSortDirection.asc ? "ascending" : "descending";
    }
    return React.createElement("div", { className: classes, onClick: () => props.onClick && props.onClick(), "aria-hidden": false, "aria-sort": ariaSort },
        React.createElement("label", { className: "normal", "aria-hidden": true }, props.caption),
        React.createElement("label", { className: "short", "aria-hidden": true }, props.shortCaption || props.caption),
        props.onClick &&
            React.createElement(buttonWithHover_1.ButtonWithHover, { classes: "focusTabItem trigger", imageUri: imageUri, hoverImageUri: hoverImageUri, accessibility: { label: (0, utils_1.stringFormat)(translation_1.translation.GENERAL__HEADER_TITLE__ACCESSIBILITY, props.caption, ariaSort) } }));
};
exports.default = ColumnHeader;
