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
exports.ProductsHeader = void 0;
const React = __importStar(require("react"));
const componentDecorators_1 = require("../../shared/componentDecorators");
const translation_1 = require("../../../services/translation/translation");
const session_1 = require("../../../session/session");
const types_1 = require("../../../services/analytics/types");
const lodash_1 = require("lodash");
const searchBox_1 = __importDefault(require("../../shared/controls/searchBox"));
const ANALYTICS_EVENT_DEBOUNCE_MS = 4000;
class ProductsHeader extends React.Component {
    constructor(props) {
        super(props);
        this.state = {};
        this.onTextEntered = (0, lodash_1.debounce)(this.onTextEntered, ANALYTICS_EVENT_DEBOUNCE_MS).bind(this);
    }
    render() {
        return React.createElement("div", { className: "filters", role: "text" },
            React.createElement(searchBox_1.default, { value: this.props.freeText, ariaLabel: translation_1.translation.PRODUCTS__SEARCH_TITLE__ACCESSIBILITY, ariaLive: this.props.searchBoxAriaLive, onChange: e => this.onFreeTextChanged(e) }));
    }
    onFreeTextChanged(e) {
        let freeText = e.currentTarget.value.trimStart();
        if (freeText === this.props.freeText) {
            return;
        }
        this.props.onFreeTextChanged(freeText);
        this.onTextEntered(e.currentTarget.value);
    }
    onTextEntered(text) {
        let events = {
            ga: [{
                    eventName: types_1.eAnalyticsEvents.search,
                    parameters: {
                        "page": "Products",
                        "searchString": text,
                    }
                }]
        };
        session_1.session.runAnalyticsEvent(events).then();
    }
}
exports.ProductsHeader = ProductsHeader;
__decorate([
    componentDecorators_1.stopEvent
], ProductsHeader.prototype, "onFreeTextChanged", null);
