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
const types_1 = require("../../../services/os/types");
const utils_1 = require("../../../services/utils");
const translation_1 = require("../../../services/translation/translation");
const react_1 = require("react");
const osIcon_1 = __importDefault(require("../../shared/icons/osIcon"));
const TargetOSSelectionList = (props) => {
    let osList = [types_1.eOSType.mac, types_1.eOSType.windows];
    if (props.requiredOS) {
        osList = osList.filter(os => os === props.requiredOS);
    }
    const prevRequiredOS = (0, react_1.useRef)();
    (0, react_1.useEffect)(() => {
        if (prevRequiredOS.current !== props.requiredOS) {
            props.onChange(props.requiredOS || props.targetOS);
        }
        prevRequiredOS.current = props.requiredOS;
    }, [props.requiredOS]);
    let items = osList.map(osType => {
        return {
            value: osType,
            selected: props.targetOS === osType || props.requiredOS === osType,
            caption: (0, utils_1.capitalizeFirstLetter)(types_1.eOSType[osType]),
            icon: React.createElement(osIcon_1.default, { disable: true, osType: osType }),
            accessibility: { label: types_1.eOSType[osType].toString() },
            classes: "focusTabItem focusListItem"
        };
    });
    return React.createElement("div", { className: "field list radio osTarget" },
        React.createElement("label", null, translation_1.translation.PRODUCTS__TARGET_OS_TITLE),
        React.createElement(selectionList_1.SelectionList, { items: items, showCheckboxes: true, onSelectionChanged: item => props.onChange(item.value) }));
};
exports.default = TargetOSSelectionList;
