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
const translation_1 = require("../../../services/translation/translation");
const externalLink_1 = require("../../shared/links/externalLink");
const themeContext_1 = require("../../contexts/themeContext");
const imageIcon_1 = require("../../shared/icons/imageIcon");
const utils_1 = require("../../../services/utils");
const SystemRequirements = (props) => {
    let theme = React.useContext(themeContext_1.ThemeContext);
    return React.createElement("div", { className: "systemRequirements" },
        React.createElement(imageIcon_1.MemoizedIcon, { className: "vectorIcon", imageUri: `creativeAccess/addendum-info-${theme}.svg` }),
        translation_1.translation.SUBSCRIPTION__SYSTEM_REQUIREMENTS__MESSAGE_1,
        React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION__SYSTEM_REQUIREMENTS__LINK_1, uri: props.systemRequirementsUrl, accessibility: { label: (0, utils_1.stringFormat)("%s %s %s", translation_1.translation.SUBSCRIPTION__SYSTEM_REQUIREMENTS__MESSAGE_1, translation_1.translation.SUBSCRIPTION__SYSTEM_REQUIREMENTS__LINK_1, translation_1.translation.SUBSCRIPTION__SYSTEM_REQUIREMENTS__MESSAGE_4) } }),
        translation_1.translation.SUBSCRIPTION__SYSTEM_REQUIREMENTS__MESSAGE_2,
        React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION__SYSTEM_REQUIREMENTS__LINK_2, uri: props.supportedDAWSUrl, accessibility: { label: (0, utils_1.stringFormat)("%s %s %s", translation_1.translation.SUBSCRIPTION__SYSTEM_REQUIREMENTS__MESSAGE_1, translation_1.translation.SUBSCRIPTION__SYSTEM_REQUIREMENTS__LINK_2, translation_1.translation.SUBSCRIPTION__SYSTEM_REQUIREMENTS__MESSAGE_4) } }),
        translation_1.translation.SUBSCRIPTION__SYSTEM_REQUIREMENTS__MESSAGE_3);
};
exports.default = React.memo(SystemRequirements);
