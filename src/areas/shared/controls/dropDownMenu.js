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
exports.eDropdownMenuItemIcon = exports.eDropdownMenuAlign = exports.DropDownMenu = void 0;
const React = __importStar(require("react"));
const decorators_1 = require("../../../services/decorators/decorators");
const componentDecorators_1 = require("../componentDecorators");
const roundedCheckbox_1 = require("./roundedCheckbox");
const tour_1 = require("../../tour/tour");
const common_1 = require("../common");
const keyNames_1 = require("../keyNames");
const imageIcon_1 = __importDefault(require("../icons/imageIcon"));
const openCloseToggle_1 = __importDefault(require("../icons/openCloseToggle"));
const classnames_1 = __importDefault(require("classnames"));
class DropDownMenu extends React.Component {
    constructor(props) {
        super(props);
        this.menuContainerElementRef = React.createRef();
        this.listElementRef = React.createRef();
        this.id = DropDownMenu.sId++;
        this.state = {
            isOpen: false
        };
    }
    componentDidMount() {
        DropDownMenu.sInstances.push(this);
        this.props.onSetIsOpen && this.props.onSetIsOpen.subscribe(this.setIsOpen);
    }
    componentWillUnmount() {
        let index = DropDownMenu.sInstances.findIndex(other => other === this);
        if (index >= 0) {
            DropDownMenu.sInstances.splice(index, 1);
        }
        this.props.onSetIsOpen && this.props.onSetIsOpen.unsubscribe(this.setIsOpen);
    }
    render() {
        let empty = this.props.items.length === 0;
        let caption = null;
        let isPlaceHolderShown = false;
        let menuLabelID = `lblDropDownMenu${this.id}`;
        if (this.props.selectedIndex !== undefined) {
            let item = this.props.items[this.props.selectedIndex];
            caption = React.createElement(React.Fragment, null,
                item.iconType === eDropdownMenuItemIcon.image && React.createElement(imageIcon_1.default, { imageUri: item.imageUri, key: "icon" }),
                React.createElement("label", { className: "caption", "aria-hidden": true, id: menuLabelID, key: "text" }, item.caption));
        }
        if (empty && this.props.emptyMessage) {
            caption = React.createElement("label", { className: "empty caption" }, this.props.emptyMessage);
        }
        if (!caption) {
            caption = React.createElement("label", { className: "placeHolder caption" }, this.props.caption);
            isPlaceHolderShown = true;
        }
        let canOpen = this.props.items.length > 1 || (this.props.items.length === 1 && isPlaceHolderShown);
        let isOpen = canOpen && this.state.isOpen;
        let classes = [DropDownMenu.className,
            empty ? "empty" : "",
            this.props.className,
            isOpen ? "open" : "",
            this.props.selectedIndex === undefined ? "invalid" : ""].join(" ");
        let buttonClasses = (0, classnames_1.default)("current", { "hotspotItem": this.props.hotspotItem });
        let focus = empty ? common_1.NON_FOCUSABLE : common_1.FOCUSABLE;
        let accessibility = {
            label: this.props.accessibility?.label, role: "combobox", labelledBy: menuLabelID, ariaExpanded: true
        };
        return React.createElement("div", { className: classes, ref: this.menuContainerElementRef, onBlur: e => this.onBlur(e) },
            React.createElement(openCloseToggle_1.default, { onClick: (e) => canOpen && this.onCurrentClick(e), classes: buttonClasses, hideIcon: !canOpen || this.props.hideIcon, open: !isOpen, accessibility: accessibility, focus: focus, tourID: this.props.openCloseTourID }, caption),
            canOpen && React.createElement("ul", { className: "menu focusListContainer", ref: this.listElementRef, style: this.getMenuStyle(), onKeyDown: this.onMenuKeyDown, onWheel: (e) => this.onWheel(e) }, this.renderMenuItems(this.props.items)));
    }
    renderMenuItems(items) {
        return items.map((item, index) => React.createElement("li", { key: `menuItem_${this.id}_${index}`, onClick: e => !item.subItems && this.onItemClick(e, item), className: `${item.className || ""} ${index === this.props.selectedIndex ? "selected" : ""} ${item.separatorItem ? "separatorItem" : ""}` }, this.renderItem(item)));
    }
    static closeAll() {
        if (tour_1.tourService.isOpen) {
            return;
        }
        DropDownMenu.sInstances.forEach(instance => instance.state.isOpen && instance.setIsOpen(false));
    }
    onItemClick(_, item) {
        if (!this.props.dontCloseOnClick) {
            this.setState({ ...this.state, isOpen: false });
        }
        item.onClick?.();
    }
    onBlur(e) {
        if (!this.menuContainerElementRef.current || !e.relatedTarget || e.relatedTarget.tagName.toLowerCase() === "dialog") {
            return;
        }
        try {
            if (!this.menuContainerElementRef.current.contains(e.relatedTarget)) {
                this.setState({ ...this.state, isOpen: false });
            }
        }
        catch (e) {
        }
    }
    onMouseDown(e) {
        if (!this.menuContainerElementRef.current) {
            return;
        }
        let target = e.target;
        try {
            this.setState({ ...this.state, isOpen: this.menuContainerElementRef.current.contains(target) });
        }
        catch {
        }
    }
    onKeyDown(e) {
        if (e.key === keyNames_1.keyNames.tab || e.key === keyNames_1.keyNames.arrowDown || e.key === keyNames_1.keyNames.arrowUp || e.shiftKey) {
            return;
        }
        if (this.props.items[0].iconType === eDropdownMenuItemIcon.checkbox || this.props.dontCloseOnClick) {
            if (e.key === keyNames_1.keyNames.space || e.key === keyNames_1.keyNames.enter) {
                return;
            }
        }
        this.setIsOpen(false);
    }
    onCurrentClick(_) {
        this.setState({ ...this.state, isOpen: !this.state.isOpen }, () => this.props.onOpenClick?.notify());
    }
    onWheel(e) {
        e.stopPropagation();
    }
    onMenuKeyDown(e) {
        if (e.key === keyNames_1.keyNames.arrowDown || e.key === keyNames_1.keyNames.arrowUp) {
            e.preventDefault();
        }
    }
    getMenuStyle() {
        let result = {
            position: "fixed"
        };
        if (!this.state.isOpen) {
            result.visibility = "hidden";
        }
        if (!this.menuContainerElementRef.current || !this.listElementRef.current || !this.state.isOpen) {
            return result;
        }
        let boundingRect = this.menuContainerElementRef.current.getBoundingClientRect();
        let listBoundingRect = this.listElementRef.current.getBoundingClientRect();
        if (boundingRect.bottom + listBoundingRect.height > window.innerHeight) {
            result.bottom = 0;
        }
        else if (this.props.scrollableContainer) {
            result.top = boundingRect.top;
        }
        switch (this.props.alignMenu || eDropdownMenuAlign.none) {
            case eDropdownMenuAlign.far:
                result.left = boundingRect.right - listBoundingRect.width;
                break;
            case eDropdownMenuAlign.near:
                result.left = boundingRect.left;
                break;
            default:
        }
        if (boundingRect.left + listBoundingRect.width > window.innerWidth) {
            result.right = 0;
        }
        return result;
    }
    onScroll(_e) {
        if (tour_1.tourService.isOpen) {
            return;
        }
        this.setState({ ...this.state, isOpen: false });
    }
    onResize(_e) {
        if (!this.state.isOpen) {
            return;
        }
        this.setState({ ...this.state, isOpen: false });
    }
    renderItem(item) {
        const onClick = (e) => {
            e.stopPropagation();
            this.onItemClick(e, item);
        };
        if (item.separatorItem) {
            return;
        }
        if (item.subItems) {
            return React.createElement("details", null,
                React.createElement("summary", { role: item.accessibility?.role ?? "menuitem", "aria-label": item.accessibility?.label }, item.caption),
                React.createElement("ul", { className: "subMenu", role: "group" }, this.renderMenuItems(item.subItems)));
        }
        else if (item.iconType === eDropdownMenuItemIcon.checkbox) {
            return React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: item.checked, accessibility: item.accessibility, focus: item.focus, onClick: (e) => onClick(e) }, item.caption);
        }
        else {
            return React.createElement("button", { className: "imageButton focusListItem", role: item.accessibility?.role ?? "menuitem", "aria-checked": item.checked, "aria-label": item.accessibility?.label, onClick: (e) => onClick(e) },
                item.iconType === eDropdownMenuItemIcon.image && React.createElement(imageIcon_1.default, { imageUri: item.imageUri }),
                item.caption);
        }
    }
    setIsOpen(isOpen) {
        this.setState({ ...this.state, isOpen: isOpen });
    }
}
exports.DropDownMenu = DropDownMenu;
DropDownMenu.className = "dropDownMenu";
DropDownMenu.sInstances = [];
DropDownMenu.sId = 0;
(() => {
    document.addEventListener("mousedown", e => DropDownMenu.sInstances.forEach(instance => instance.state.isOpen && instance.onMouseDown(e)));
    document.addEventListener("keydown", e => DropDownMenu.sInstances.forEach(instance => instance.state.isOpen && instance.onKeyDown(e)));
    document.addEventListener("wheel", e => DropDownMenu.sInstances.forEach(instance => instance.state.isOpen && instance.onScroll(e)), { passive: true });
    window.addEventListener("resize", e => DropDownMenu.sInstances.forEach(instance => instance.state.isOpen && instance.onResize(e)));
})();
__decorate([
    componentDecorators_1.stopEvent
], DropDownMenu.prototype, "onItemClick", null);
__decorate([
    decorators_1.bind
], DropDownMenu.prototype, "onMouseDown", null);
__decorate([
    decorators_1.bind
], DropDownMenu.prototype, "onKeyDown", null);
__decorate([
    componentDecorators_1.stopEvent
], DropDownMenu.prototype, "onCurrentClick", null);
__decorate([
    decorators_1.bind
], DropDownMenu.prototype, "onMenuKeyDown", null);
__decorate([
    decorators_1.bind
], DropDownMenu.prototype, "setIsOpen", null);
var eDropdownMenuAlign;
(function (eDropdownMenuAlign) {
    eDropdownMenuAlign[eDropdownMenuAlign["none"] = 0] = "none";
    eDropdownMenuAlign[eDropdownMenuAlign["near"] = 1] = "near";
    eDropdownMenuAlign[eDropdownMenuAlign["far"] = 2] = "far";
})(eDropdownMenuAlign || (exports.eDropdownMenuAlign = eDropdownMenuAlign = {}));
var eDropdownMenuItemIcon;
(function (eDropdownMenuItemIcon) {
    eDropdownMenuItemIcon[eDropdownMenuItemIcon["none"] = 0] = "none";
    eDropdownMenuItemIcon[eDropdownMenuItemIcon["image"] = 1] = "image";
    eDropdownMenuItemIcon[eDropdownMenuItemIcon["checkbox"] = 2] = "checkbox";
})(eDropdownMenuItemIcon || (exports.eDropdownMenuItemIcon = eDropdownMenuItemIcon = {}));
