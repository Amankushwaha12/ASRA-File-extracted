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
exports.Collapsible = void 0;
const React = __importStar(require("react"));
const openCloseToggle_1 = __importDefault(require("../icons/openCloseToggle"));
const componentDecorators_1 = require("../componentDecorators");
const common_1 = require("../common");
const utils_1 = require("../../../services/utils");
const translation_1 = require("../../../services/translation/translation");
class Collapsible extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            collapsed: !!this.props.defaultCollapsed
        };
    }
    render() {
        const ToggleComp = this.props.customToggleClass || openCloseToggle_1.default;
        const CustomTitle = this.props.titleClass ? this.props.titleClass : null;
        let collapsed = this.state.collapsed;
        let classes = ["collapsible", this.props.className, collapsed ? "collapsed" : "expanded"].join(" ");
        let toggleStatusTitle = collapsed ? translation_1.translation.GENERAL__SHOW_TITLE__ACCESSIBILITY : translation_1.translation.GENERAL__HIDE_TITLE__ACCESSIBILITY;
        let accessibility = { ...this.props.accessibility, hidden: false,
            label: this.props.accessibility?.label || (0, utils_1.stringFormat)(translation_1.translation.GENERAL__COLLAPSIBLE_TITLE__ACCESSIBILITY, toggleStatusTitle, this.props.title || "")
        };
        return React.createElement("div", { className: classes },
            React.createElement("label", { className: "title", onClick: e => this.onClick(e), "aria-hidden": true },
                this.props.title,
                CustomTitle && React.createElement(CustomTitle, { collapsed: collapsed }),
                React.createElement(ToggleComp, { open: collapsed, accessibility: accessibility, focus: common_1.FOCUSABLE, classes: this.props.toggleClaasName })),
            !collapsed && this.props.children);
    }
    onClick(_) {
        this.setState({ ...this.state, collapsed: !this.state.collapsed });
    }
}
exports.Collapsible = Collapsible;
__decorate([
    componentDecorators_1.stopEvent
], Collapsible.prototype, "onClick", null);
