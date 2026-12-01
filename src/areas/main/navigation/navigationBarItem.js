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
exports.NavigationBarItem = exports.getNavigationBarItemId = void 0;
const React = __importStar(require("react"));
const utils_1 = require("../../../services/utils");
const common_1 = require("../../shared/common");
const translation_1 = require("../../../services/translation/translation");
const keyNames_1 = require("../../shared/keyNames");
const classnames_1 = __importDefault(require("classnames"));
const getNavigationBarItemId = (action) => `action${(0, utils_1.getOnlyAlphanumeric)(action.text)}`;
exports.getNavigationBarItemId = getNavigationBarItemId;
const NavigationBarItem = (props) => {
    let id = (0, exports.getNavigationBarItemId)(props.action);
    let classes = (0, classnames_1.default)(`action ${props.action.key}`, { selected: props.selected, hidden: !props.action.visible, inactive: props.inactive });
    let actionClasses = (0, classnames_1.default)({ "hotspotItem": props.selected }, "actionIcon", props.action.key, "focusListItem", "focusTabItem");
    let isSelectedTitle = props.selected ? translation_1.translation.SETTINGS__SELECTED_TITLE : translation_1.translation.GENERAL__NOT_SELECTED_TITLE__ACCESSIBILITY;
    let tourID = `nav-${props.action.key}`;
    let tabIndex = props.inactive ? common_1.TAB_INDEX_IGNORE : common_1.TAB_INDEX_AUTO;
    let onKeyDown = (e) => {
        if (e.key === keyNames_1.keyNames.space || e.key === keyNames_1.keyNames.enter) {
            e.preventDefault();
            props.onAction();
        }
    };
    return React.createElement("div", { className: classes, role: "cell", onClick: props.onAction, "data-tour-id": tourID },
        React.createElement("a", { id: id, className: actionClasses, draggable: false, role: "tab", tabIndex: tabIndex, href: `#${id}`, "data-name": props.action.text, "aria-label": `${isSelectedTitle} ${props.action.accessibility?.label ?? props.action.text}`, "data-automation-role": props.action.key, "aria-selected": props.selected, onKeyDown: (e) => onKeyDown(e) }),
        React.createElement("label", { "aria-hidden": true }, props.action.text));
};
exports.NavigationBarItem = NavigationBarItem;
