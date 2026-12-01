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
const externalLink_1 = require("../links/externalLink");
const translation_1 = require("../../../services/translation/translation");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const EulaExternalLink = () => React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUPPORT__EULA__LINK, uri: wavesData_1.wavesData.supportEula },
    React.createElement("label", { className: "eula", "aria-hidden": true },
        " (",
        translation_1.translation.SUPPORT__EULA__LINK_CAPTION,
        ")"));
exports.default = React.memo(EulaExternalLink);
