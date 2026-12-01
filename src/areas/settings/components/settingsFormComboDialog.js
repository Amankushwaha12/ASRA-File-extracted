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
exports.SettingsFormComboDialog = void 0;
const React = __importStar(require("react"));
const dropDownMenu_1 = require("../../shared/controls/dropDownMenu");
const translation_1 = require("../../../services/translation/translation");
const tooltip_1 = require("../../shared/controls/tooltip");
const common_1 = require("../../shared/common");
class SettingsFormComboDialog extends React.Component {
    constructor(props) {
        super(props);
        this.state = { open: false };
    }
    render() {
        let items = this.buildItems();
        let placeHolder = this.getPlaceHolder();
        let hasSelected = this.props.options.some(o => !!o.selected);
        return React.createElement("div", { className: `row ${this.props.className || ""}` },
            React.createElement("label", { className: "caption", "aria-hidden": true },
                this.props.caption,
                this.props.tooltip && React.createElement(tooltip_1.Tooltip, { text: this.props.tooltip })),
            React.createElement("span", { className: "description" }, !this.props.multiSelect && this.props.children),
            React.createElement(dropDownMenu_1.DropDownMenu, { caption: placeHolder, items: items, selectedIndex: this.props.selectedIndex, className: hasSelected ? "selected" : "", alignMenu: this.props.alignMenu || dropDownMenu_1.eDropdownMenuAlign.far, accessibility: this.props.accessibility, emphasizeTrigger: false, dontCloseOnClick: this.props.multiSelect, scrollableContainer: true }),
            this.props.multiSelect && this.props.children);
    }
    buildItems() {
        let result = [];
        for (let option of this.props.options) {
            let selected;
            let onClick;
            let iconType = dropDownMenu_1.eDropdownMenuItemIcon.none;
            let focus = common_1.NON_FOCUSABLE;
            let accessibilityItem = { role: "button", label: option.caption };
            if (this.props.multiSelect && option.isSelectAll) {
                let hasUnselectedItem = this.props.options.some(o => !o.isSelectAll && !o.selected);
                selected = !hasUnselectedItem;
                onClick = () => this.toggleSelectAll(hasUnselectedItem);
            }
            else {
                selected = !!option.selected;
                onClick = () => this.toggleSelectOne(option.value);
            }
            if (this.props.multiSelect) {
                focus = common_1.FOCUSABLE;
                accessibilityItem = { ...accessibilityItem, role: "checkbox" };
                iconType = dropDownMenu_1.eDropdownMenuItemIcon.checkbox;
            }
            result.push({
                caption: option.caption,
                className: [selected ? "selected" : "", option.isSelectAll ? "selectAll" : "", option.className || ""].join(" "),
                onClick: onClick,
                focus: focus,
                iconType: iconType,
                checked: selected,
                accessibility: accessibilityItem
            });
        }
        return result;
    }
    toggleSelectAll(shouldSelectAll) {
        let selectedValues = [];
        if (shouldSelectAll) {
            selectedValues = this.props.options.filter(item => !item.isSelectAll).map(i => i.value);
        }
        this.props.onChanged(selectedValues);
    }
    toggleSelectOne(value) {
        let selectedValues = [];
        if (this.props.multiSelect) {
            selectedValues = this.props.options.filter(o => !o.isSelectAll &&
                ((value === o.value) !== o.selected))
                .map(o => o.value);
        }
        else {
            selectedValues.push(value);
        }
        this.props.onChanged(selectedValues);
    }
    getPlaceHolder() {
        let result = this.props.placeHolder;
        if (this.props.multiSelect) {
            let selected = this.props.options.filter(o => !o.isSelectAll && o.selected);
            if (selected.length === 1) {
                result = selected[0].caption;
            }
            else if (selected.length > 1) {
                result = `${selected.length.toString()} ${translation_1.translation.SETTINGS__SELECTED_TITLE}`;
            }
        }
        return result;
    }
}
exports.SettingsFormComboDialog = SettingsFormComboDialog;
