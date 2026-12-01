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
Object.defineProperty(exports, "__esModule", { value: true });
exports.eTooltipDirection = exports.Tooltip = void 0;
const React = __importStar(require("react"));
const componentDecorators_1 = require("../componentDecorators");
const translation_1 = require("../../../services/translation/translation");
const userSettings_1 = require("../../../services/configuration/user/userSettings");
const themeContext_1 = require("../../contexts/themeContext");
const decorators_1 = require("../../../services/decorators/decorators");
class Tooltip extends React.Component {
    constructor(props) {
        super(props);
        this.containerRef = React.createRef();
        this.textRef = React.createRef();
        this.triggerRef = React.createRef();
        this.state = { isOpen: false };
    }
    componentDidMount() {
        Tooltip.sInstances.push(this);
    }
    componentWillUnmount() {
        let index = Tooltip.sInstances.findIndex(other => other === this);
        if (index >= 0) {
            Tooltip.sInstances.splice(index, 1);
        }
    }
    shouldComponentUpdate(nextProps, nextState) {
        return nextProps.text !== this.props.text || nextState.isOpen !== this.state.isOpen;
    }
    render() {
        if (!userSettings_1.userSettings.userInterface.showTooltips) {
            return null;
        }
        let subType = this.props.isInsideButton ? "-button" : "";
        let imageUri = `../res/images/controls/${this.context}/info${subType}${this.state.isOpen ? "-hover" : ""}.svg`;
        let ariaHidden = this.props.accessibility?.hidden ?? false;
        let role = ariaHidden ? "comment" : "tooltip";
        let trigger = this.props.trigger;
        if (trigger) {
            trigger = React.createElement("span", { ref: this.triggerRef }, trigger);
        }
        else {
            trigger = React.createElement("img", { draggable: false, src: imageUri, alt: translation_1.translation.GENERAL__SHOW_TOOLTIP, className: "trigger", ref: this.triggerRef });
        }
        return React.createElement("div", { className: `tooltip ${this.state.isOpen ? "open" : "close"}`, ref: this.containerRef, "aria-hidden": ariaHidden, role: role, onMouseEnter: e => this.onMouseEnter(e), onMouseLeave: e => this.onMouseLeave(e), onClick: e => this.onClick(e), "aria-label": this.props.text },
            trigger,
            React.createElement("span", { className: "tooltipContent", ref: this.textRef, style: this.getTextStyle() }, this.props.text || this.props.children));
    }
    onMouseLeave(_) {
        if (!this.state.isOpen) {
            return;
        }
        this.setState({ ...this.state, isOpen: false });
    }
    onMouseEnter(e) {
        if (this.state.isOpen) {
            return;
        }
        for (let instance of Tooltip.sInstances) {
            if (!instance.state.isOpen || instance.hitTestFromNativeEvent(e.nativeEvent)) {
                continue;
            }
            instance.setState({ ...instance.state, isOpen: false });
        }
        this.setState({ ...this.state, isOpen: true });
    }
    onClick(e) {
        if (this.state.isOpen && this.hitTestFromNativeEvent(e.nativeEvent)) {
            return;
        }
        this.setState({ ...this.state, isOpen: true });
    }
    hitTestFromNativeEvent(e) {
        let result = false;
        try {
            let target = e.target;
            result = (this.containerRef.current && this.containerRef.current.contains(target)) ||
                (this.textRef.current && this.textRef.current.contains(target)) ||
                (this.triggerRef.current && this.triggerRef.current.contains(target)) || false;
        }
        catch {
        }
        return result;
    }
    onDocumentMouseDown(e) {
        if (!this.state.isOpen || !this.textRef.current) {
            return;
        }
        if (!this.hitTestFromNativeEvent(e)) {
            this.setState({ ...this.state, isOpen: false });
        }
    }
    onScroll(_e) {
        if (!this.state.isOpen) {
            return;
        }
        this.setState({ ...this.state, isOpen: false });
    }
    getTextStyle() {
        let result = {
            position: "fixed"
        };
        if (!this.state.isOpen || !this.textRef.current || !this.triggerRef.current) {
            return result;
        }
        let triggerBoundingRect = this.triggerRef.current.getBoundingClientRect();
        let textBoundingRect = this.textRef.current.getBoundingClientRect();
        let direction = this.props.direction !== undefined ? this.props.direction : eTooltipDirection.top;
        let deltaX = 5;
        switch (direction) {
            case eTooltipDirection.left:
                let right = window.innerWidth - triggerBoundingRect.left + deltaX;
                if (right - textBoundingRect.width < 0) {
                    result.left = 0;
                }
                else {
                    result.right = right;
                }
                result.top = triggerBoundingRect.top + (triggerBoundingRect.height / 2) - (textBoundingRect.height / 2);
                break;
            case eTooltipDirection.right:
                let left = triggerBoundingRect.right + deltaX;
                if (left + textBoundingRect.width > window.innerWidth) {
                    result.right = 0;
                }
                else {
                    result.left = left;
                }
                result.top = triggerBoundingRect.top + (triggerBoundingRect.height / 2) - (textBoundingRect.height / 2);
                break;
            case eTooltipDirection.top:
            default:
                result.top = Math.max(0, triggerBoundingRect.top - textBoundingRect.height);
                let rightBound = (triggerBoundingRect.left - textBoundingRect.width / 2) + textBoundingRect.width;
                if (rightBound > window.innerWidth) {
                    result.right = 0;
                }
                else {
                    result.left = triggerBoundingRect.left;
                }
        }
        return result;
    }
}
exports.Tooltip = Tooltip;
Tooltip.sInstances = [];
Tooltip.contextType = themeContext_1.ThemeContext;
(() => {
    document.addEventListener("mousedown", e => Tooltip.sInstances.forEach(instance => instance.state.isOpen && instance.onDocumentMouseDown(e)));
    document.addEventListener("wheel", e => Tooltip.sInstances.forEach(instance => instance.state.isOpen && instance.onScroll(e)), { passive: true });
})();
__decorate([
    componentDecorators_1.stopEvent
], Tooltip.prototype, "onMouseLeave", null);
__decorate([
    componentDecorators_1.stopEvent
], Tooltip.prototype, "onMouseEnter", null);
__decorate([
    componentDecorators_1.stopEvent
], Tooltip.prototype, "onClick", null);
__decorate([
    decorators_1.bind
], Tooltip.prototype, "onDocumentMouseDown", null);
var eTooltipDirection;
(function (eTooltipDirection) {
    eTooltipDirection[eTooltipDirection["top"] = 0] = "top";
    eTooltipDirection[eTooltipDirection["left"] = 1] = "left";
    eTooltipDirection[eTooltipDirection["right"] = 2] = "right";
})(eTooltipDirection || (exports.eTooltipDirection = eTooltipDirection = {}));
