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
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const utils_1 = require("../../../services/utils");
const themeContext_1 = require("../../contexts/themeContext");
const imageIcon_1 = require("../../shared/icons/imageIcon");
const UpgradeTier = props => {
    let theme = React.useContext(themeContext_1.ThemeContext);
    return React.createElement("div", { className: "upgradeTier" },
        React.createElement(imageIcon_1.MemoizedIcon, { className: "vectorIcon", imageUri: `creativeAccess/upgrade-addendum-${theme}.svg` }),
        React.createElement(externalLink_1.MemoizedExternalLink, { description: (0, utils_1.stringFormat)(translation_1.translation.SUBSCRIPTION__UPGRADE__LINK, props.highTierProductName), uri: wavesData_1.wavesData.subscriptionUpgrade }),
        translation_1.translation.SUBSCRIPTION__UPGRADE__MESSAGE);
};
exports.default = React.memo(UpgradeTier);
