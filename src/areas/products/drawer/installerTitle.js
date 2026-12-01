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
const React = __importStar(require("react"));
const translation_1 = require("../../../services/translation/translation");
const react_1 = require("react");
const MAX_INPUT_LENGTH = 30;
const InstallerTitle = (props) => {
    const [title, setTitle] = (0, react_1.useState)(props.title || "");
    const inputRef = (0, react_1.useRef)(null);
    (0, react_1.useEffect)(() => {
        setTitle(props.title || "");
    }, [props.title]);
    props.onCreateRef(inputRef);
    const handleChange = (e) => {
        const newValue = e.currentTarget.value;
        setTitle(newValue);
        props.onChange(newValue);
    };
    return React.createElement("div", { className: "field notes" },
        React.createElement("label", null, translation_1.translation.PRODUCTS__NAMES_TITLE),
        React.createElement("input", { type: "text", ref: inputRef, maxLength: MAX_INPUT_LENGTH, value: title, placeholder: translation_1.translation.PRODUCTS__NAME_PLACE_HOLDER_TITLE, onChange: handleChange }));
};
exports.default = InstallerTitle;
