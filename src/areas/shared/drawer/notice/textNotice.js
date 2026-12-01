"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const notice_1 = __importDefault(require("./notice"));
const common_1 = require("../common");
const TextNotice = (props) => {
    let { text, children, ...baseProps } = { ...props };
    let classes = ["notice", common_1.eNoticeType[props.type], "invalid"].join(" ");
    return react_1.default.createElement(notice_1.default, { ...baseProps, classes: classes },
        react_1.default.createElement("label", { className: "textWithSpaces" }, text),
        children);
};
exports.default = TextNotice;
