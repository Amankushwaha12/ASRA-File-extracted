"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.relatedProductStore = void 0;
const decorators_1 = require("../../services/decorators/decorators");
const connection_1 = require("../../services/network/connection");
const centralRemoteConfiguration_1 = require("../../services/configuration/remote/centralRemoteConfiguration");
const logger_1 = require("../../services/log/logger");
const types_1 = require("../../services/types");
const common_1 = require("../../session/behaviours/products/common");
const baseProductStore_1 = require("./baseProductStore");
const common_2 = require("../../services/version/common");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const osService_1 = require("../../services/os/osService");
const RELATED_PRODUCTS_DATA = "RELATED_PRODUCTS_DATA";
const PARENT_RELATIONS_DATA = "PARENT_RELATIONS_DATA";
class RelatedProductsStore extends baseProductStore_1.BaseProductStore {
    constructor() {
        super(...arguments);
        this.relatedProducts = [];
        this.parentRelations = [];
        this.keys = [RELATED_PRODUCTS_DATA, PARENT_RELATIONS_DATA];
    }
    async update(sessionData) {
        if (!sessionData.loggedIn) {
            return false;
        }
        let cachedRelatedProducts = this.storageBehaviour.loadSync(RELATED_PRODUCTS_DATA);
        let fetched = false;
        this.relatedProducts = [];
        if (!cachedRelatedProducts?.length) {
            let request = {
                TimeToken: sessionData.timeToken,
                UserGuid: sessionData.userGuid,
                ClientAppVersion: (0, common_2.versionToString)(appInformationService_1.appInformationService.version),
                IsAio: osService_1.osService.metadata.isAIO,
                IsVenue: osService_1.osService.metadata.isVenue
            };
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.getRelatedProductsUri, request);
            logger_1.logger.info("RelatedProductsStore::update server has responded success?", response.IsSuccess);
            if (!response || !response.IsSuccess || !response.oResult) {
                let errorMessage = response && response.Exception ? types_1.CentralError.parse(response.Exception).message : "An unspecified error has occurred on the server";
                throw new Error(errorMessage);
            }
            if (response.oResult) {
                for (let current of response.oResult) {
                    this.relatedProducts.push((0, common_1.mapRelatedProduct)(current));
                }
                fetched = true;
            }
        }
        else {
            this.relatedProducts.push(...cachedRelatedProducts);
            logger_1.logger.info("RelatedProductsStore::update all products are known");
        }
        if (fetched) {
            this.storageBehaviour.saveSync(RELATED_PRODUCTS_DATA, this.relatedProducts);
        }
        return true;
    }
    locateByName(name) {
        return this.relatedProducts.find(product => product.relatedProductName === name || product.installInfo.indexInstallSource === name);
    }
    locateByProductId(productId) {
        return this.relatedProducts.find(product => product.relatedProductID == productId);
    }
    updateParentRelations(products) {
        let cachedParentRelations = this.storageBehaviour.loadSync(PARENT_RELATIONS_DATA);
        let rebuilt = !cachedParentRelations?.length;
        this.parentRelations = [];
        if (!cachedParentRelations?.length) {
            for (let product of products) {
                for (let relatedProduct of product.relatedProducts) {
                    let relation = {
                        parentProductID: product.keys.productID || -1,
                        childProductID: relatedProduct.relatedProductID,
                    };
                    if (!this.parentRelations.some(pr => pr.parentProductID === relation.parentProductID && pr.childProductID === relation.childProductID)) {
                        this.parentRelations.push(relation);
                    }
                }
            }
        }
        else {
            this.parentRelations.push(...cachedParentRelations);
            logger_1.logger.info("RelatedProductsStore::updateParentRelations all parent relations are known");
        }
        if (rebuilt) {
            this.storageBehaviour.saveSync(PARENT_RELATIONS_DATA, this.parentRelations);
        }
    }
    getParentProductIds(relatedProductId) {
        return this.parentRelations.filter(pr => pr.childProductID === relatedProductId).map(pr => pr.parentProductID);
    }
}
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("RelatedProductsStore::update")
], RelatedProductsStore.prototype, "update", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("RelatedProductsStore::updateParentRelations")
], RelatedProductsStore.prototype, "updateParentRelations", null);
exports.relatedProductStore = new RelatedProductsStore();
