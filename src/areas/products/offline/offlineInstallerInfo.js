"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const translation_1 = require("../../../services/translation/translation");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const externalLink_1 = require("../../shared/links/externalLink");
const browseIcon_1 = __importDefault(require("../../shared/icons/browseIcon"));
const OfflineInstallerInfo = (props) => {
    let title = props.supportedInstaller ? props.installer.metadata.title : translation_1.translation.OFFLINE_INSTALLER__UNSUPPORTED_INSTALLER__TITLE;
    let externalLinkLearnMore = !props.supportedInstaller &&
        react_1.default.createElement(externalLink_1.MemoizedExternalLink, { uri: wavesData_1.wavesData.unsupportedOS, description: translation_1.translation.OFFLINE_INSTALLER__INFO__LEARN_MORE });
    return react_1.default.createElement("div", { className: "packageName" },
        react_1.default.createElement("label", { className: "title" },
            title,
            " ",
            externalLinkLearnMore),
        react_1.default.createElement("label", { className: "path", title: props.installer.folder },
            react_1.default.createElement(browseIcon_1.default, { onClick: e => props.onPathClick(e), path: props.installer.folder }),
            props.installer.folder));
};
exports.default = OfflineInstallerInfo;
