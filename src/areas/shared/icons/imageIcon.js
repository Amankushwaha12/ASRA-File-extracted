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
exports.MemoizedIcon = void 0;
const React = __importStar(require("react"));
const classnames_1 = __importDefault(require("classnames"));
const ImageIcon = (props) => {
    let { imageUri, className, onClick, altText, accessibility, focus, ...others } = { ...props };
    let clickable = !!onClick;
    let role = clickable ? { role: "button" } : {};
    others = { ...others, ...role };
    className = (0, classnames_1.default)("icon", className, { clickable });
    return React.createElement("img", { draggable: false, src: `../res/images/${imageUri}`, className: className, alt: altText, "aria-hidden": accessibility?.hidden ?? true, "aria-label": accessibility?.label ?? altText, tabIndex: focus?.tabIndex, onClick: e => onClick && onClick(e), ...others });
};
exports.default = ImageIcon;
exports.MemoizedIcon = React.memo(ImageIcon);
