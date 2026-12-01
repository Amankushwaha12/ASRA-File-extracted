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
const imageIcon_1 = require("../../shared/icons/imageIcon");
const externalLink_1 = require("../../shared/links/externalLink");
const translation_1 = require("../../../services/translation/translation");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const themeContext_1 = require("../../contexts/themeContext");
const TryIllugen = (_) => {
    let theme = React.useContext(themeContext_1.ThemeContext);
    return React.createElement("div", { className: "tryIllugen" },
        React.createElement(imageIcon_1.MemoizedIcon, { className: "vectorIcon", imageUri: `creativeAccess/addendum-info-${theme}.svg` }),
        translation_1.translation.ILLUGEN__TRY_FOR_FREE__MESSAGE,
        React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.ILLUGEN__TRY_FOR_FREE__LINK, uri: wavesData_1.wavesData.illugenTryOnWebsite }));
};
exports.default = React.memo(TryIllugen);
