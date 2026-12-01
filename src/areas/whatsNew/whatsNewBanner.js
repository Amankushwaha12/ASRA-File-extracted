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
exports.WhatsNewBanner = void 0;
const React = __importStar(require("react"));
const componentDecorators_1 = require("../shared/componentDecorators");
const openExternal_1 = require("../../services/externalProcess/openExternal");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
class WhatsNewBanner extends React.Component {
    constructor() {
        super(...arguments);
        this.shadowRootRef = React.createRef();
    }
    componentDidMount() {
        if (!this.shadowRootRef.current?.shadowRoot) {
            const { style, bannerContent } = this.createContent();
            this.shadowRoot = this.shadowRootRef.current?.attachShadow({ mode: "open" });
            if (this.shadowRoot) {
                this.shadowRoot.appendChild(style);
                this.shadowRoot.innerHTML += bannerContent;
            }
            this.shadowRoot?.querySelectorAll("a").forEach(anchor => anchor.addEventListener("click", e => this.handleClick(e)));
        }
        else {
            this.shadowRoot = this.shadowRootRef.current?.shadowRoot;
        }
    }
    render() {
        return React.createElement("div", { className: "whatsNewBanner", ref: this.shadowRootRef });
    }
    async handleClick(e) {
        let anchor = e.target;
        await openExternal_1.openExternal.open(anchor.href);
    }
    createContent() {
        const style = document.createElement('link');
        const bannerContent = this.props.info.bannerContent.replace(/href="([^"]+)"/g, (match, address) => `href="${wavesData_1.wavesData.getWhatsNewBannerLink(address)}"`);
        style.rel = "stylesheet";
        style.type = "text/css";
        style.href = this.props.info.cssUrl;
        return { style, bannerContent };
    }
}
exports.WhatsNewBanner = WhatsNewBanner;
__decorate([
    componentDecorators_1.stopEvent
], WhatsNewBanner.prototype, "handleClick", null);
