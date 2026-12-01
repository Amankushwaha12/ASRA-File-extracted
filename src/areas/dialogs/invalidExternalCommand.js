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
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const utils_1 = require("../../services/utils");
const translation_1 = require("../../services/translation/translation");
const types_1 = require("../../session/types");
const externalLink_1 = require("../shared/links/externalLink");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const imageIcon_1 = require("../shared/icons/imageIcon");
const InvalidExternalCommand = props => {
    let errorCode = (props.errorInfo?.status === undefined) ? types_1.eExternalProcessRequestStatus.loginFailed : props.errorInfo?.status;
    let description = props.errorInfo?.description;
    let title, firstRow, secondLineBeforeLink = "";
    if (errorCode === types_1.eExternalProcessRequestStatus.loginFailed) {
        title = translation_1.translation.INVALID_COMMAND__LOGIN_FAILED__TITLE;
        firstRow = translation_1.translation.INVALID_COMMAND__LOGIN_FAILED__MESSAGE_LINE_1;
        if (!description) {
            secondLineBeforeLink = translation_1.translation.INVALID_COMMAND__LOGIN_FAILED__MESSAGE_LINE_2_BEFORE_LINK;
        }
    }
    else if (errorCode === types_1.eExternalProcessRequestStatus.linkExpired) {
        title = translation_1.translation.INVALID_COMMAND__LINK_EXPIRED__TITLE;
        description = translation_1.translation.INVALID_COMMAND__LINK_EXPIRED__MESSAGE_LINE_1;
        firstRow = translation_1.translation.INVALID_COMMAND__LINK_EXPIRED__MESSAGE_LINE_2_BEFORE_LINK;
    }
    else {
        title = translation_1.translation.INVALID_COMMAND__ERROR__TITLE;
        firstRow = translation_1.translation.INVALID_COMMAND__ERROR__MESSAGE_LINE_1;
        secondLineBeforeLink = translation_1.translation.INVALID_COMMAND__ERROR__MESSAGE_LINE_2_BEFORE_LINK;
    }
    return React.createElement(React.Fragment, null,
        React.createElement(imageIcon_1.MemoizedIcon, { imageUri: "dialogs/failed.svg", key: "icon" }),
        React.createElement("label", { key: "title", className: "title" }, title),
        React.createElement("label", { key: "row1", className: "row" }, firstRow),
        React.createElement("span", { key: "row2", className: `row installAndActivate ${types_1.eExternalProcessRequestStatus[errorCode]}` }, description
            ?
                (0, utils_1.stringFormat)(translation_1.translation.INVALID_COMMAND__LOGIN_FAILED__CUSTOM_MESSAGE, description)
            :
                React.createElement(React.Fragment, null,
                    (0, utils_1.stringFormat)(secondLineBeforeLink, appInformationService_1.appInformationService.name),
                    React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.INVALID_COMMAND__INSTALL_AND_ACTIVATE__LINK, uri: wavesData_1.wavesData.externalInstallationFailedInstallAndActivate }),
                    translation_1.translation.INVALID_COMMAND__INSTALL_AND_ACTIVATE__AFTER_LINK)),
        React.createElement("span", { key: "row3", className: "row assistance" },
            translation_1.translation.INVALID_COMMAND__ASSISTANCE__MESSAGE,
            React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.INVALID_COMMAND__ASSISTANCE__LINK, uri: wavesData_1.wavesData.externalInstallationFailedContactUs }),
            "."));
};
exports.default = InvalidExternalCommand;
