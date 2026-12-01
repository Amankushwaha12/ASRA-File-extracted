"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseDummyProduct = void 0;
const centralSettings_1 = require("../services/configuration/central/centralSettings");
class BaseDummyProduct {
    constructor(guids) {
        this.guids = guids;
        this.creationDate = new Date();
        this.isInstallable = false;
        this.isBundle = false;
    }
    get dotlessVersion() {
        return centralSettings_1.centralSettings.onlineProducts.at(-1).repositoryKey;
    }
    get version() {
        return centralSettings_1.centralSettings.onlineProducts.at(-1).repositoryKey;
    }
}
exports.BaseDummyProduct = BaseDummyProduct;
