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
exports.WhatsNew = void 0;
const React = __importStar(require("react"));
const whatsNewCarousel_1 = require("./whatsNewCarousel");
const translation_1 = require("../../services/translation/translation");
const common_1 = require("../main/common");
const header_1 = require("../shared/controls/header");
const actionFooter_1 = require("../footer/actionFooter");
const types_1 = require("../main/types");
const types_2 = require("./types");
const marketingService_1 = require("../../services/marketing/marketingService");
const whatsNewBanner_1 = require("./whatsNewBanner");
const decorators_1 = require("../../services/decorators/decorators");
const externalLink_1 = require("../shared/links/externalLink");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const scrollbar_1 = __importDefault(require("../shared/controls/scrollbar"));
const AUTO_SYNC_INTERVAL = 30 * 60 * 1000;
const MAX_CAROUSEL_PRODUCTS = 20;
class WhatsNew extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            newProducts: [],
            recommendedProducts: []
        };
    }
    async componentDidMount() {
        await this.sync(false);
        this.syncInterval = setInterval(() => this.sync(true), AUTO_SYNC_INTERVAL);
        marketingService_1.marketingService.onSessionDataChange.subscribe(this.onSessionDataChange);
    }
    async componentWillUnmount() {
        clearInterval(this.syncInterval);
        marketingService_1.marketingService.onSessionDataChange.unsubscribe(this.onSessionDataChange);
    }
    async onSessionDataChange() {
        await this.sync(true);
    }
    async sync(refresh) {
        let bannerInfo;
        let newProducts;
        let recommendedProducts;
        if (refresh) {
            marketingService_1.marketingService.purgeCache();
        }
        bannerInfo = await marketingService_1.marketingService.getBannerInfo();
        newProducts = await marketingService_1.marketingService.getNewProducts();
        recommendedProducts = await marketingService_1.marketingService.getRecommendedProducts();
        newProducts = newProducts.slice(0, MAX_CAROUSEL_PRODUCTS);
        recommendedProducts = recommendedProducts.slice(0, MAX_CAROUSEL_PRODUCTS);
        this.setState({
            bannerInfo: (0, types_2.marketingToWhatsNewBanner)(bannerInfo),
            newProducts: newProducts.map(prod => (0, types_2.marketingToWhatsNewProduct)(prod)),
            recommendedProducts: recommendedProducts.map(prod => (0, types_2.marketingToWhatsNewProduct)(prod))
        });
    }
    render() {
        let showRecommendedProducts = this.state.recommendedProducts.length > 0;
        return React.createElement("div", { className: `${(0, common_1.getViewClassName)(common_1.MAIN_VIEWS.whatsNew)} hotspotContainer`, "data-tour-id": common_1.MAIN_VIEWS.whatsNew.tourID },
            React.createElement(header_1.Header, { title: translation_1.translation.WHATS_NEW__TAB__NAME }),
            React.createElement(scrollbar_1.default, null,
                React.createElement("div", { className: "main" },
                    React.createElement("div", { className: "content focusListContainer" },
                        this.state.bannerInfo && React.createElement(whatsNewBanner_1.WhatsNewBanner, { info: this.state.bannerInfo }),
                        React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.WHATS_NEW__RELEASE_NOTES, className: "releaseNotes", uri: wavesData_1.wavesData.whatsNewReleaseNotes }),
                        React.createElement(whatsNewCarousel_1.WhatsNewCarousel, { heading: translation_1.translation.WHATS_NEW__NEW_PRODUCTS, items: this.state.newProducts, className: "new" }),
                        showRecommendedProducts && React.createElement(whatsNewCarousel_1.WhatsNewCarousel, { heading: translation_1.translation.WHATS_NEW__RECOMMENDED_PRODUCTS, items: this.state.recommendedProducts, className: "recommended" })))),
            React.createElement(actionFooter_1.ActionFooter, { parentView: types_1.eMainViewType.whatsNew }));
    }
}
exports.WhatsNew = WhatsNew;
__decorate([
    decorators_1.bind
], WhatsNew.prototype, "onSessionDataChange", null);
__decorate([
    decorators_1.bind
], WhatsNew.prototype, "sync", null);
