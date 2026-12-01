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
exports.ButtonWithHover = void 0;
const React = __importStar(require("react"));
const themeContext_1 = require("../../contexts/themeContext");
const keyNames_1 = require("../keyNames");
class ButtonWithHover extends React.Component {
    constructor(props) {
        super(props);
        this.buttonRef = React.createRef();
        this.state = {
            isFocus: false,
            isHover: false
        };
    }
    componentDidMount() {
        this.props.autoFocus && this.buttonRef.current?.focus();
    }
    render() {
        let { open, accessibility, dataName } = { ...this.props };
        let baseImageName = `controls/${this.context}/`;
        let imageUri = `${baseImageName}${this.state.isHover || this.state.isFocus ? this.props.hoverImageUri : this.props.imageUri}`;
        let ariaChecked = accessibility?.ariaCheck ? open : undefined;
        let ariaExpanded = accessibility?.ariaExpanded ? !open : undefined;
        return React.createElement("button", { tabIndex: this.props.focus?.tabIndex, className: `imageButton ${this.props.classes}`, ref: this.buttonRef, "data-name": dataName, type: "button", title: this.props.tooltip, "aria-label": accessibility?.label, "aria-labelledby": accessibility?.labelledBy, role: accessibility?.role, "aria-haspopup": !!accessibility?.labelledBy, "aria-hidden": accessibility?.hidden, "aria-expanded": ariaExpanded, "aria-multiselectable": !!accessibility?.labelledBy, "aria-checked": ariaChecked, "aria-controls": accessibility?.ariaControls, onMouseLeave: () => this.onHover(false), onMouseEnter: () => this.onHover(true), onBlur: () => this.onBlur(), onFocus: () => this.onFocus(true), onKeyUp: (e) => this.onKeyUp(e), onClick: (e) => this.onClick(e), "data-tour-id": this.props.tourID },
            this.props.children,
            !this.props.hideIcon && React.createElement("img", { draggable: false, src: `../res/images/${imageUri}`, alt: accessibility?.label, "aria-hidden": true, className: "icon" }));
    }
    onHover(isHover) {
        this.setState({
            ...this.state,
            isHover: isHover
        });
    }
    onFocus(isFocus) {
        this.setState({
            ...this.state,
            isFocus: isFocus
        });
    }
    onBlur() {
        this.onFocus(false);
    }
    onClick(e) {
        this.props.onClick?.(e);
    }
    onKeyUp(e) {
        if (e.key === keyNames_1.keyNames.space) {
            this.onClick(e);
        }
        else if (e.key === keyNames_1.keyNames.enter) {
            e.stopPropagation?.();
        }
    }
}
exports.ButtonWithHover = ButtonWithHover;
ButtonWithHover.contextType = themeContext_1.ThemeContext;
