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
const selectionList_1 = require("../../shared/list/selectionList");
const common_1 = require("../../shared/common");
const utils_1 = require("../../../services/utils");
const translation_1 = require("../../../services/translation/translation");
const types_1 = require("../../../services/configuration/user/types");
const common_2 = require("../../../products/common");
const classnames_1 = __importDefault(require("classnames"));
const SampleLibraries = (props) => {
    let relatedProducts = props.productWithMetaData.product.relatedProducts;
    let disabled = !!props.disabled;
    if (relatedProducts.length === 0 || disabled) {
        return null;
    }
    let items = [];
    let byType = new Map();
    let selectedSize = 0;
    let sharedSize = 0;
    let focusable = (props.alreadyCovered) ? {} : common_1.FOCUSABLE;
    let onSelectedProductClick = (props.alreadyCovered)
        ? () => { }
        : (listItem) => props.onRelatedProductClick(props.productWithMetaData, listItem.value);
    let sharedProducts = [];
    for (let rp of relatedProducts) {
        if (!(0, common_2.isSeparatedRelatedProduct)(rp)) {
            sharedProducts.push(rp);
            continue;
        }
        if (!byType.has(rp.installInfo.type)) {
            byType.set(rp.installInfo.type, []);
        }
        byType.get(rp.installInfo.type).push(rp);
    }
    if (byType.size === 0) {
        for (let rp of sharedProducts) {
            if (!byType.has(rp.installInfo.type)) {
                byType.set(rp.installInfo.type, []);
            }
            byType.get(rp.installInfo.type).push(rp);
        }
        sharedProducts = [];
    }
    sharedSize = sharedProducts.reduce((acc, current) => acc += current.installInfo.size, 0);
    for (let type of byType.keys()) {
        let isSelected = props.productWithMetaData.metadata.selectedSampleTypes.has(type);
        let relatedProducts = byType.get(type);
        let size = relatedProducts.reduce((acc, current) => acc += current.installInfo.size, 0);
        if (isSelected) {
            selectedSize += size;
        }
        let caption = relatedProducts.length === 1 || relatedProducts.every(rp => rp.installInfo.shortName === relatedProducts[0].installInfo.shortName) ? relatedProducts[0].installInfo.shortName : types_1.eSampleLibraryOptions[type]?.toLocaleUpperCase();
        let accessibility = {
            role: "checkbox",
            label: props.alreadyCovered ? "" : (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__SAMPLE_LIBRARIES_TITLE__ACCESSIBILITY, caption, (0, common_1.gigabyteAsString)(size))
        };
        items.push({
            caption: caption,
            disabled: disabled || props.alreadyCovered,
            value: type,
            selected: isSelected,
            accessibility: accessibility,
            classes: (0, classnames_1.default)({ "focusTabItem": !props.alreadyCovered, "alreadyCovered": props.alreadyCovered, })
        });
    }
    if (selectedSize > 0) {
        selectedSize += sharedSize;
    }
    return React.createElement("span", { className: "sampleLibraries" },
        React.createElement(selectionList_1.SelectionList, { items: items, focus: focusable, accessibility: { role: "group" }, inactive: props.inactive, onSelectionChanged: onSelectedProductClick }),
        React.createElement("label", { "aria-hidden": true, className: "size" }, selectedSize > 0 ? (0, common_1.gigabyteAsString)(selectedSize) : ""));
};
exports.default = SampleLibraries;
