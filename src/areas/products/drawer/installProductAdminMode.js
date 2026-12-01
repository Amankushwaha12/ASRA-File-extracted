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
const selectionList_1 = require("../../shared/list/selectionList");
const translation_1 = require("../../../services/translation/translation");
const adminActionsSelectionList_1 = __importDefault(require("./adminActionsSelectionList"));
const types_1 = require("../types");
const InstallProductAdminMode = (props) => {
    let captionsForAction = [translation_1.translation.INCLUDE_REMOTE_LICENSE_CONFIRM, translation_1.translation.INCLUDE_REMOTE_LICENSE_CANCEL];
    let activationOptions = [true, false].map((action, i) => {
        return {
            value: action,
            selected: props.shouldActivate === action,
            caption: captionsForAction[i],
            accessibility: { label: captionsForAction[i] }
        };
    });
    return React.createElement(adminActionsSelectionList_1.default, { ...props },
        props.hasLicense && props.installationType === types_1.eSoftwareInstallOptions.installRemotely &&
            React.createElement("div", { key: "activationOptions", className: "field list radio " },
                React.createElement("label", null, translation_1.translation.SHOULD_INCLUDE_REMOTE_LICENSE),
                React.createElement(selectionList_1.SelectionList, { items: activationOptions, showCheckboxes: true, onSelectionChanged: item => props.onChangeActivationStatus(item.value) })),
        props.children);
};
exports.default = InstallProductAdminMode;
