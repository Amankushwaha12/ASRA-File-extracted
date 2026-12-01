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
const translation_1 = require("../../services/translation/translation");
const types_1 = require("../../services/dialog/types");
const simpleDialogButton_1 = require("./simpleDialogButton");
const dialogConfirmation_1 = __importDefault(require("./dialogConfirmation"));
const ClearCacheConfirmation = (props) => {
    let restartAction = () => {
        props.close({ resultType: types_1.eDialogResult.ok, resultObject: { afterCleanup: types_1.eAfterCacheCleanup.restartCentral } });
    };
    let actionChildren = React.createElement(simpleDialogButton_1.SimpleDialogButton, { caption: translation_1.translation.SETTINGS__CLEAR_CACHE__RESTART_CENTRAL_TITLE, onClick: restartAction, className: "close" });
    return React.createElement(dialogConfirmation_1.default, { iconUri: "dialogs/notice.svg", title: translation_1.translation.SETTINGS__CLEAR_CACHE_TITLE, message: translation_1.translation.SETTINGS__CLEAR_CACHE_CONFIRMATION__MESSAGE, caption: translation_1.translation.SETTINGS__CLEAR_CACHE__EXIT_CENTRAL_TITLE, captionClassName: "exitApp nondescript", captionLabel: true, actionChildren: actionChildren, ...props });
};
exports.default = ClearCacheConfirmation;
