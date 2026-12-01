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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const React = __importStar(require("react"));
const translation_1 = require("../../../services/translation/translation");
const types_1 = require("../../../services/dialog/types");
const dialogService_1 = require("../../../services/dialog/dialogService");
const themeContext_1 = require("../../contexts/themeContext");
const common_1 = require("../../shared/common");
const closeIcon_1 = __importDefault(require("../../shared/icons/closeIcon"));
const ProductUpdatesList = (props) => {
    let theme = React.useContext(themeContext_1.ThemeContext);
    return React.createElement("li", { className: "listItem updatesSummary", role: "row" },
        React.createElement("label", { className: "name" }, translation_1.translation.PRODUCTS__DRAWER__WAVES_UPDATES),
        React.createElement("button", { className: "details nondescript", tabIndex: common_1.TAB_INDEX_AUTO, "aria-hidden": false, "aria-label": translation_1.translation.UPDATE__UPDATES_TOOLTIP_TITLE__ACCESSIBILITY, role: "cell", onClick: () => dialogService_1.dialogService.showCustomDialog(types_1.eCustomDialog.updateList, {
                newContent: props.products.filter(p => p.metadata.hasNewContent && !p.metadata.hasBinaryUpdate).map(p => p.product),
                binaryUpdates: props.products.filter(p => p.metadata.hasBinaryUpdate).map(p => p.product)
            }) },
            React.createElement("img", { className: "icon details", draggable: false, role: "button", src: `../res/images/controls/${theme}/info-inverted.svg`, alt: "Update details" })),
        React.createElement("div", { className: "closeIconContainer", role: "cell" },
            React.createElement(closeIcon_1.default, { onClick: () => props.onRemoveClick(), classes: "focusListItem", accessibility: { label: translation_1.translation.PRODUCTS__DRAWER__WAVES_UPDATES__ACCESSIBILITY }, dataName: translation_1.translation.PRODUCTS__DRAWER__WAVES_UPDATES__ACCESSIBILITY })));
};
exports.default = ProductUpdatesList;
