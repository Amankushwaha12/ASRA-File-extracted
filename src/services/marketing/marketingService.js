"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.marketingService = exports.MarketingService = void 0;
const decorators_1 = require("../decorators/decorators");
let MarketingService = class MarketingService {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    getNewProducts() {
        return this.behaviour.getNewProducts();
    }
    getRecommendedProducts() {
        return this.behaviour.getRecommendedProducts();
    }
    getBannerInfo() {
        return this.behaviour.getBannerInfo();
    }
    get onSessionDataChange() {
        return this.behaviour.onSessionDataChange;
    }
    async precacheData() { }
    purgeCache() { }
};
exports.MarketingService = MarketingService;
__decorate([
    decorators_1.cached
], MarketingService.prototype, "getNewProducts", null);
__decorate([
    decorators_1.cached
], MarketingService.prototype, "getRecommendedProducts", null);
__decorate([
    decorators_1.cached
], MarketingService.prototype, "getBannerInfo", null);
exports.MarketingService = MarketingService = __decorate([
    (0, decorators_1.withPrecache)()
], MarketingService);
exports.marketingService = new MarketingService();
