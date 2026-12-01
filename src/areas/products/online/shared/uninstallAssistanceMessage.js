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
const translation_1 = require("../../../../services/translation/translation");
const UninstallAssistanceMessage = (_props) => React.createElement(React.Fragment, null,
    translation_1.translation.PRODUCTS__DRAWER__UNINSTALL_ASSISTANCE_MESSAGE,
    _props.licensesIncluded && (_props.deviceName
        ? translation_1.translation.PRODUCTS__DRAWER__UNINSTALL_MOVE_LICENSES_ASSISTANCE_MESSAGE
        : translation_1.translation.PRODUCTS__DRAWER__UNINSTALL_LICENSES_ACTIVATED_ASSISTANCE_MESSAGE),
    _props.deviceName && React.createElement("span", { className: "deviceName" },
        " ",
        _props.deviceName,
        ". "));
exports.default = React.memo(UninstallAssistanceMessage);
