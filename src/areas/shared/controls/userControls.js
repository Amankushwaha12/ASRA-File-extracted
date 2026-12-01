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
const session_1 = require("../../../session/session");
const dropDownMenu_1 = require("./dropDownMenu");
const translation_1 = require("../../../services/translation/translation");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const openExternal_1 = require("../../../services/externalProcess/openExternal");
const loginButton_1 = __importDefault(require("./loginButton"));
const UserControls = (props) => {
    let inner;
    if (props.isLoggedIn) {
        let items = [
            {
                caption: translation_1.translation.WELCOME_AND_LOGIN__GO_TO_MY_ACCOUNT,
                onClick: () => openExternal_1.openExternal.open(wavesData_1.wavesData.menuMyAccount),
                accessibility: { role: "button", label: translation_1.translation.WELCOME_AND_LOGIN__GO_TO_MY_ACCOUNT },
                className: "",
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.none
            },
            {
                caption: translation_1.translation.WELCOME_AND_LOGIN__LOGOUT_CAPTION,
                onClick: () => session_1.session.logout(),
                accessibility: { role: "button", label: translation_1.translation.WELCOME_AND_LOGIN__LOGOUT_CAPTION },
                className: "",
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.none
            }
        ];
        inner = React.createElement(dropDownMenu_1.DropDownMenu, { caption: props.userName, accessibility: { label: translation_1.translation.GENERAL__USER_ACCOUNT_ACCESSIBILITY }, alignMenu: dropDownMenu_1.eDropdownMenuAlign.far, emphasizeTrigger: true, items: items, openCloseTourID: "userControls" });
    }
    else {
        inner = React.createElement(loginButton_1.default, { className: "nondescript", autofocus: false });
    }
    return React.createElement("div", { className: "userControls" }, inner);
};
exports.default = UserControls;
