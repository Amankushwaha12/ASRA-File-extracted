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
const utils_1 = require("../../../services/utils");
const actionButton_1 = __importDefault(require("../controls/actionButton"));
const DrawerAction = (props) => React.createElement("div", { className: "actions hotspotContainer", role: "presentation" },
    React.createElement(actionButton_1.default, { classNames: "action large hotspotItem focusListItem focusTabItem", caption: props.action.caption, disabled: props.action.disabled, requiresNetworkStatus: props.action.requiresNetworkStatus, ariaLabelDisabled: (0, utils_1.stringFormat)(translation_1.translation.GENERAL__NOTICE__CONFIRM_ALL_TITLE__ACCESSIBILITY, props.action.caption), onAction: props.action.onClick, onMouseEnter: props.activatedTimer }),
    props.children);
exports.default = DrawerAction;
