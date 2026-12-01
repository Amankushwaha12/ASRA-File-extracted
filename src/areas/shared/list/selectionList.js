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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
exports.SelectionList = void 0;
const React = __importStar(require("react"));
const componentDecorators_1 = require("../componentDecorators");
const common_1 = require("../common");
const roundedCheckbox_1 = require("../controls/roundedCheckbox");
const session_1 = require("../../../session/session");
const types_1 = require("../../../services/analytics/types");
const classnames_1 = __importDefault(require("classnames"));
const MAX_TEXT_LENGTH = 35;
class SelectionList extends React.Component {
    constructor(props) {
        super(props);
    }
    render() {
        let hasSelected = false;
        let innerItems = this.props.items.map((item, index) => {
            hasSelected = hasSelected || !!item.selected;
            return React.createElement(SelectionListItem, { key: `sli_${index}`, accessibility: item.accessibility, focus: this.props.focus, classes: item.classes, focusListItem: this.props.focusListContainer, showCheckbox: this.props.showCheckboxes, onSelectionChanged: (e, selected) => this.onSelectionChanged(e, item, index, selected), ...item });
        });
        let className = (0, classnames_1.default)("selectionList", { "focusListContainer": this.props.focusListContainer, "showCheckboxes": this.props.showCheckboxes, "invalid": hasSelected });
        return React.createElement("ul", { className: className, role: this.props.accessibility?.role, "aria-label": this.props.accessibility?.label }, innerItems);
    }
    onSelectionChanged(_, item, index, selected) {
        if (this.props.inactive) {
            return;
        }
        if (selected && !this.props.multiSelect) {
            this.props.items.forEach(item => item.selected = false);
        }
        this.props.items[index].selected = selected;
        this.props.onSelectionChanged(item);
        let events = {
            ga: [{
                    eventName: types_1.eAnalyticsEvents.selectionChanged,
                    parameters: {
                        "page": item.caption
                    }
                }]
        };
        session_1.session.runAnalyticsEvent(events).then();
    }
}
exports.SelectionList = SelectionList;
__decorate([
    componentDecorators_1.stopEvent
], SelectionList.prototype, "onSelectionChanged", null);
const SelectionListItem = (props) => {
    let { disabled, selected, accessibility, focus, showCheckbox, icon, caption, children, onSelectionChanged } = { ...props };
    let className = ["listItem",
        disabled ? "disabled" : "",
        selected ? "selected" : ""].join(" ");
    let checkBox = null;
    let focusable = accessibility?.label || focus?.tabIndex;
    let buttonClasses = (0, classnames_1.default)("listItemButton", { "focusListItem": props.focusListItem }, props.classes);
    if (showCheckbox) {
        checkBox = React.createElement(roundedCheckbox_1.RoundedCheckbox, { className: "selectionListItemIcon", accessibility: accessibility, focus: common_1.FOCUSABLE, checked: selected ?? false });
    }
    return React.createElement("li", { className: className },
        React.createElement("button", { onClick: e => !disabled && onSelectionChanged(e, !selected), className: buttonClasses, disabled: disabled, "aria-label": accessibility?.label, "aria-selected": selected, "aria-checked": selected, tabIndex: (0, common_1.isFocusable)(focusable), role: accessibility?.role, type: "button", "aria-hidden": false },
            checkBox,
            icon,
            React.createElement("label", { className: "selectionListItemCaption", title: caption, "aria-hidden": true },
                truncateText(caption),
                " ",
                children)));
};
function truncateText(text) {
    return text && text.length > MAX_TEXT_LENGTH ? text.substring(0, MAX_TEXT_LENGTH - 3) + "..." : text;
}
