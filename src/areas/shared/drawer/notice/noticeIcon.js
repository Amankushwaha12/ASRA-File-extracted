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
const common_1 = require("../common");
const themeContext_1 = require("../../../contexts/themeContext");
const imageIcon_1 = require("../../icons/imageIcon");
const NoticeIcon = (props) => {
    let iconUri;
    let classes = `noticeIcon`;
    let theme = React.useContext(themeContext_1.ThemeContext);
    switch (props.noticeType) {
        case common_1.eNoticeType.warning:
            iconUri = `controls/${theme}/warning.svg`;
            break;
        case common_1.eNoticeType.attention:
            iconUri = `controls/${theme}/attention.svg`;
            break;
        case common_1.eNoticeType.confirmed:
            iconUri = `controls/${theme}/confirmed.svg`;
            break;
        default:
    }
    return !!iconUri ? React.createElement(imageIcon_1.MemoizedIcon, { className: classes, imageUri: iconUri }) : null;
};
exports.default = React.memo(NoticeIcon);
