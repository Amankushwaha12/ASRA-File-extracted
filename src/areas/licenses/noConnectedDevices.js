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
const translation_1 = require("../../services/translation/translation");
const externalLink_1 = require("../shared/links/externalLink");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const utils_1 = require("../../services/utils");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const imageIcon_1 = require("../shared/icons/imageIcon");
const themeContext_1 = require("../contexts/themeContext");
const NoConnectedDevices = () => {
    let theme = React.useContext(themeContext_1.ThemeContext);
    return React.createElement("div", { className: "noDevices" },
        React.createElement(imageIcon_1.MemoizedIcon, { imageUri: `controls/${theme}/search-not-found.svg` }),
        React.createElement("div", { className: "message" },
            React.createElement("div", { className: "row" }, (0, utils_1.stringFormat)(translation_1.translation.DEVICES__NO_CONNECTED_DEVICES__MESSAGE_1, appInformationService_1.appInformationService.name)),
            React.createElement("div", { className: "row" },
                translation_1.translation.DEVICES__NO_CONNECTED_DEVICES__MESSAGE_2,
                React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.DEVICES__NO_CONNECTED_DEVICES__LINK, uri: wavesData_1.wavesData.licensesNoConnectedDevicesContactSupport }),
                translation_1.translation.DEVICES__NO_CONNECTED_DEVICES__MESSAGE_3)));
};
exports.default = React.memo(NoConnectedDevices);
