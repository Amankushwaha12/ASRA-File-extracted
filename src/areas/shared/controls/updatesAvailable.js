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
exports.UpdatesAvailable = void 0;
const React = __importStar(require("react"));
const session_1 = require("../../../session/session");
const translation_1 = require("../../../services/translation/translation");
const common_1 = require("../common");
const UpdatesAvailable = (props) => session_1.session.metadata.hasUpdates && React.createElement("button", { className: "updates danger", onClick: e => props.onClick(e), tabIndex: common_1.TAB_INDEX_AUTO, "aria-label": translation_1.translation.UPDATE__UPDATES_TITLE__ACCESSIBILITY }, translation_1.translation.PRODUCTS__HEADER__UPDATE_BUTTON_TITLE);
exports.UpdatesAvailable = UpdatesAvailable;
