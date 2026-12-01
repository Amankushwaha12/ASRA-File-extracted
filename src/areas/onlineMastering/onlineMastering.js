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
exports.OnlineMastering = void 0;
const React = __importStar(require("react"));
const header_1 = require("../shared/controls/header");
const common_1 = require("../main/common");
const translation_1 = require("../../services/translation/translation");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const openExternal_1 = require("../../services/externalProcess/openExternal");
const componentDecorators_1 = require("../shared/componentDecorators");
const decorators_1 = require("../../services/decorators/decorators");
const externalLink_1 = require("../shared/links/externalLink");
const utils_1 = require("../../services/utils");
const lodash_1 = require("lodash");
const types_1 = require("../shared/types");
const imageIcon_1 = require("../shared/icons/imageIcon");
const themeContext_1 = require("../contexts/themeContext");
const scrollbar_1 = __importDefault(require("../shared/controls/scrollbar"));
const smartActions_1 = __importDefault(require("../smartActions/smartActions"));
const actionButton_1 = __importDefault(require("../shared/controls/actionButton"));
class OnlineMastering extends React.Component {
    constructor() {
        super(...arguments);
        this.headlineID = (0, lodash_1.uniqueId)("lblHeadline");
        this.taglineID = (0, lodash_1.uniqueId)("lblTagline");
        this.descriptionID = (0, lodash_1.uniqueId)("lblDescription");
        this.learnMoreID = (0, lodash_1.uniqueId)("btnLearnMore");
    }
    render() {
        let headline = this.renderHeadline();
        let tagline = this.renderTagline();
        let addendum = this.renderAddendum();
        let ctas = [
            React.createElement("label", { className: "description", id: this.descriptionID, key: "description" }, translation_1.translation.ONLINE_MASTERING__DESCRIPTION),
            this.renderLearnMoreButton()
        ];
        return React.createElement("div", { className: `${(0, common_1.getViewClassName)(common_1.MAIN_VIEWS.onlineMastering)} drawerShown hotspotContainer`, "data-tour-id": common_1.MAIN_VIEWS.onlineMastering.tourID },
            React.createElement(header_1.Header, { title: common_1.MAIN_VIEWS.onlineMastering.text }),
            React.createElement(scrollbar_1.default, null,
                React.createElement(smartActions_1.default, { headline: headline, tagline: tagline, addendum: addendum, imageUri: `creativeAccess/central.svg` }, ...ctas)));
    }
    renderHeadline() {
        return React.createElement("label", { className: "headline", id: this.headlineID }, translation_1.translation.ONLINE_MASTERING__WELCOME__HEADER);
    }
    renderTagline() {
        return React.createElement("span", { className: "tagline" },
            React.createElement("span", { id: this.taglineID },
                translation_1.translation.ONLINE_MASTERING__GENERAL__TAGLINE_1,
                React.createElement("span", { className: "colored" }, translation_1.translation.ONLINE_MASTERING__GENERAL__TAGLINE_2),
                translation_1.translation.ONLINE_MASTERING__GENERAL__TAGLINE_3));
    }
    renderLearnMoreButton() {
        return React.createElement(actionButton_1.default, { key: "learnMore", classNames: "large", caption: translation_1.translation.ONLINE_MASTERING__LEARN_MORE__BUTTON, id: this.learnMoreID, "aria-labelledby": (0, utils_1.stringFormat)("%s %s", this.descriptionID, this.learnMoreID), onAction: e => this.onLearnMoreClick(e), "data-automation-role": `${common_1.MAIN_VIEWS.onlineMastering.key}learnMoreButton`, requiresNetworkStatus: types_1.NETWORK_STATUS_ONLINE });
    }
    renderAddendum() {
        return React.createElement("div", { className: "previewOLM" },
            React.createElement(imageIcon_1.MemoizedIcon, { className: "vectorIcon", imageUri: `creativeAccess/addendum-info-${this.context}.svg` }),
            React.createElement("span", null,
                translation_1.translation.ONLINE_MASTERING__PREVIEW__TEXT,
                " "),
            React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.ONLINE_MASTERING__PREVIEW__LINK, uri: wavesData_1.wavesData.wavesOnlineMasteringAddTracks, hotspotItem: true }));
    }
    async onLearnMoreClick(_) {
        await openExternal_1.openExternal.open(wavesData_1.wavesData.wavesOnlineMasteringLearnMore);
    }
}
exports.OnlineMastering = OnlineMastering;
OnlineMastering.contextType = themeContext_1.ThemeContext;
__decorate([
    decorators_1.bind,
    componentDecorators_1.stopEvent
], OnlineMastering.prototype, "onLearnMoreClick", null);
