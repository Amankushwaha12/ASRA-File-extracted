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
const utils_1 = require("../../services/utils");
const externalLink_1 = require("../shared/links/externalLink");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const RecoverableInfoDialog = (props) => React.createElement(React.Fragment, null,
    React.createElement("label", { className: "message" },
        (0, utils_1.stringFormat)(translation_1.translation.DEVICES__RECOVER_INFO__MESSAGE_1, props.recoveredOn, props.recoverableFrom),
        React.createElement(externalLink_1.MemoizedExternalLink, { uri: wavesData_1.wavesData.supportRecoveryContactSupport, description: translation_1.translation.DEVICES__RECOVER_CONTACT_SUPPORT }),
        translation_1.translation.DEVICES__RECOVER_INFO__MESSAGE_2));
exports.default = RecoverableInfoDialog;
