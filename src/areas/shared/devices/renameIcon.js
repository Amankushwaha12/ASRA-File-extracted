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
exports.RenameIcon = void 0;
const React = __importStar(require("react"));
const componentDecorators_1 = require("../componentDecorators");
const translation_1 = require("../../../services/translation/translation");
const themeContext_1 = require("../../contexts/themeContext");
const common_1 = require("../common");
const buttonWithHover_1 = require("../icons/buttonWithHover");
const imageIcon_1 = __importDefault(require("../icons/imageIcon"));
class RenameIcon extends React.Component {
    constructor(props) {
        super(props);
        this.state = {};
    }
    render() {
        let content;
        if (this.props.editing) {
            content = React.createElement(React.Fragment, null,
                this.props.valid &&
                    React.createElement(imageIcon_1.default, { imageUri: `controls/${this.context}/check-mark-enable.svg`, onMouseDown: e => this.onSaveClick(e), altText: translation_1.translation.DEVICES__RENAME__SAVE__ALT_TEXT, accessibility: { hidden: false }, focus: common_1.FOCUSABLE }),
                React.createElement(imageIcon_1.default, { imageUri: `controls/${this.context}/x-close.svg`, onMouseDown: e => this.onCancelClick(e), altText: translation_1.translation.DEVICES__RENAME__DISCARD__ALT_TEXT }));
        }
        else {
            content = React.createElement(buttonWithHover_1.ButtonWithHover, { imageUri: "rename-disable.svg", accessibility: { label: translation_1.translation.DEVICES__RENAME_TITLE__ACCESSIBILITY, hidden: false }, focus: common_1.FOCUSABLE, hoverImageUri: "rename-enable.svg", onClick: e => this.onEditClick(e) });
        }
        return content;
    }
    onEditClick(_) {
        this.props.onEditClick();
    }
    onSaveClick(_) {
        this.props.onSaveClick();
    }
    onCancelClick(_) {
        this.props.onCancelClick();
    }
}
exports.RenameIcon = RenameIcon;
RenameIcon.contextType = themeContext_1.ThemeContext;
__decorate([
    componentDecorators_1.stopEvent
], RenameIcon.prototype, "onEditClick", null);
__decorate([
    componentDecorators_1.stopEvent
], RenameIcon.prototype, "onSaveClick", null);
__decorate([
    componentDecorators_1.stopEvent
], RenameIcon.prototype, "onCancelClick", null);
