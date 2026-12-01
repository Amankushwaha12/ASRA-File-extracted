"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CacheablesProductsBehaviour = void 0;
const common_1 = require("./common");
class CacheablesProductsBehaviour {
    constructor() {
        this.cache = null;
    }
    async getProducts(sessionData, requestType) {
        if ((0, common_1.shouldPerformRescan)(requestType, this.requestType) || !this.cache) {
            this.cache = await this.doGetProducts(sessionData, requestType);
        }
        return (0, common_1.duplicateSessionProductsData)(this.cache);
    }
}
exports.CacheablesProductsBehaviour = CacheablesProductsBehaviour;
