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
exports.OutdatedVersionDialog = void 0;
const React = __importStar(require("react"));
const openExternal_1 = require("../../services/externalProcess/openExternal");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const translation_1 = require("../../services/translation/translation");
const simpleDialogButton_1 = require("./simpleDialogButton");
const imageIcon_1 = require("../shared/icons/imageIcon");
const utils_1 = require("../../services/utils");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
class OutdatedVersionDialog extends React.Component {
    constructor(props) {
        super(props);
        this.state = {};
    }
    render() {
        return React.createElement(React.Fragment, null,
            React.createElement(imageIcon_1.MemoizedIcon, { imageUri: "dialogs/notice.svg", key: "icon" }),
            React.createElement("label", { className: "title", key: "title" }, (0, utils_1.stringFormat)(translation_1.translation.UPDATE__OUTDATED_VERSION__MESSAGE, appInformationService_1.appInformationService.name)),
            React.createElement("label", { className: "message", key: "message", title: translation_1.translation.UPDATE__RECOMMENDED_UPDATE__MESSAGE }, translation_1.translation.UPDATE__RECOMMENDED_UPDATE__MESSAGE),
            React.createElement("div", { className: "actions", key: "actions" },
                React.createElement(simpleDialogButton_1.SimpleDialogButton, { caption: translation_1.translation.UPDATE__OUTDATED_VERSION__DOWNLOAD_LINK, onClick: () => OutdatedVersionDialog.onLinkClick(), className: translation_1.translation.UPDATE__OUTDATED_VERSION__DOWNLOAD_LINK, autoFocus: true })));
    }
    static async onLinkClick() {
        await openExternal_1.openExternal.open(wavesData_1.wavesData.downloadCentral);
    }
}
exports.OutdatedVersionDialog = OutdatedVersionDialog;
