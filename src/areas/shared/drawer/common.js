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
exports.renderNoticesContainer = exports.eMarketingBannerType = exports.eNoticeType = void 0;
const React = __importStar(require("react"));
const noticeContainer_1 = __importDefault(require("./notice/noticeContainer"));
const translation_1 = require("../../../services/translation/translation");
var eNoticeType;
(function (eNoticeType) {
    eNoticeType[eNoticeType["none"] = 0] = "none";
    eNoticeType[eNoticeType["warning"] = 1] = "warning";
    eNoticeType[eNoticeType["attention"] = 2] = "attention";
    eNoticeType[eNoticeType["error"] = 3] = "error";
    eNoticeType[eNoticeType["confirmed"] = 4] = "confirmed";
})(eNoticeType || (exports.eNoticeType = eNoticeType = {}));
var eMarketingBannerType;
(function (eMarketingBannerType) {
    eMarketingBannerType[eMarketingBannerType["small"] = 0] = "small";
    eMarketingBannerType[eMarketingBannerType["large"] = 1] = "large";
})(eMarketingBannerType || (exports.eMarketingBannerType = eMarketingBannerType = {}));
function renderNoticesContainer(noticeAnimation, notices) {
    let classes = `field notices ${noticeAnimation ? "noticeAnimation" : ""}`;
    return notices.length > 0 &&
        React.createElement(noticeContainer_1.default, { title: translation_1.translation.GENERAL__NOTICES_TITLE, classes: classes },
            React.createElement(React.Fragment, null, ...notices));
}
exports.renderNoticesContainer = renderNoticesContainer;
