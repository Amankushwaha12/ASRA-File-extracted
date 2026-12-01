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
const translation_1 = require("../../../../services/translation/translation");
const types_1 = require("../../types");
const columnHeader_1 = __importDefault(require("../../../shared/controls/columnHeader"));
const ProductsListHeader = (props) => React.createElement("div", { className: "productHeaders" },
    props.children,
    React.createElement(columnHeader_1.default, { className: "name", caption: translation_1.translation.PRODUCTS__NAME__COLUMN_HEADER, active: props.sortBy === types_1.eProductsViewSortType.name, sortDirection: props.sortDirection, onClick: () => props.onColumnHeaderClick(types_1.eProductsViewSortType.name) }),
    React.createElement(columnHeader_1.default, { className: "sampleLibraries", caption: "", active: props.sortBy === types_1.eProductsViewSortType.sampleLibraries, sortDirection: props.sortDirection }),
    React.createElement(columnHeader_1.default, { className: "licenseWarranty", caption: translation_1.translation.PRODUCTS__LICENSE_WARRANTY__COLUMN_HEADER, active: props.sortBy === types_1.eProductsViewSortType.warrantyEndDate, sortDirection: props.sortDirection, onClick: () => props.onColumnHeaderClick(types_1.eProductsViewSortType.warrantyEndDate) }),
    React.createElement(columnHeader_1.default, { className: "licenseLocation", caption: translation_1.translation.PRODUCTS__LICENSE_LOCATION__COLUMN_HEADER, active: props.sortBy === types_1.eProductsViewSortType.licenseLocation, sortDirection: props.sortDirection, onClick: () => props.onColumnHeaderClick(types_1.eProductsViewSortType.licenseLocation) }),
    React.createElement(columnHeader_1.default, { className: "installStatus", caption: translation_1.translation.PRODUCTS__INSTALLED_TITLE, active: props.sortBy === types_1.eProductsViewSortType.softwareStatus, sortDirection: props.sortDirection, onClick: () => props.onColumnHeaderClick(types_1.eProductsViewSortType.softwareStatus) }),
    React.createElement(columnHeader_1.default, { className: "licenseStatus", caption: translation_1.translation.PRODUCTS__ACTIVATED_TITLE, active: props.sortBy === types_1.eProductsViewSortType.licenseStatus, sortDirection: props.sortDirection, onClick: () => props.onColumnHeaderClick(types_1.eProductsViewSortType.licenseStatus) }));
exports.default = ProductsListHeader;
