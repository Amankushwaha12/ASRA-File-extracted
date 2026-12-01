"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.productGuidsStore = void 0;
const logger_1 = require("../../services/log/logger");
const types_1 = require("../../services/types");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const connection_1 = require("../../services/network/connection");
const decorators_1 = require("../../services/decorators/decorators");
const centralRemoteConfiguration_1 = require("../../services/configuration/remote/centralRemoteConfiguration");
const common_1 = require("../../services/version/common");
const osService_1 = require("../../services/os/osService");
const relatedProductsStore_1 = require("./relatedProductsStore");
const baseProductStore_1 = require("./baseProductStore");
const VERSION_ID_GUIDS = "VERSION_ID_GUIDS";
const RELATED_PRODUCTS_MAJOR_VERSION = -1;
class ProductGuidsStore extends baseProductStore_1.BaseProductStore {
    constructor() {
        super(...arguments);
        this.keys = [VERSION_ID_GUIDS];
    }
    init(storageBehaviour) {
        super.init(storageBehaviour);
        this.installedGuidsByMajorVersion = new Map();
        this.guidsByVersionIDs = new Map();
    }
    async update(sessionData, products) {
        if (!sessionData.loggedIn) {
            return false;
        }
        let cachedTuples = this.storageBehaviour.loadSync(VERSION_ID_GUIDS);
        let fetched = false;
        if (!cachedTuples?.length) {
            let request = {
                TimeToken: sessionData.timeToken,
                UserGuid: sessionData.userGuid,
                ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version),
                IsAio: osService_1.osService.metadata.isAIO,
                IsVenue: osService_1.osService.metadata.isVenue,
            };
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.getInstallationContentUri, request);
            logger_1.logger.info("ProductGuidsStore::update server has responded success?", response.IsSuccess);
            if (!response || !response.IsSuccess || !response.oResult) {
                let errorMessage = response && response.Exception ? types_1.CentralError.parse(response.Exception).message : "An unspecified error has occurred on the server";
                throw new Error(errorMessage);
            }
            if (response.oResult) {
                for (let current of response.oResult) {
                    this.guidsByVersionIDs.set(current.VersionID, current.Guids.map(g => g.toLowerCase()));
                }
                fetched = true;
            }
        }
        else {
            this.guidsByVersionIDs = new Map(cachedTuples);
            logger_1.logger.info("ProductGuidsStore::update all products are known");
        }
        for (let p of products) {
            let guidsList = this.guidsByVersionIDs.get(p.serverVersion.versionID || 0);
            guidsList && p.addGuids(guidsList);
        }
        if (fetched) {
            this.storageBehaviour.saveSync(VERSION_ID_GUIDS, Array.from(this.guidsByVersionIDs));
        }
        return true;
    }
    setInstalledGuids(products) {
        this.installedGuidsByMajorVersion.clear();
        for (let product of products) {
            if (!product.isInstalled) {
                continue;
            }
            let productMajorVersion;
            if (relatedProductsStore_1.relatedProductStore.locateByProductId(product.keys.productID))
                productMajorVersion = RELATED_PRODUCTS_MAJOR_VERSION;
            else
                productMajorVersion = product.majorVersion;
            if (!this.installedGuidsByMajorVersion.has(productMajorVersion)) {
                this.installedGuidsByMajorVersion.set(productMajorVersion, new Set());
            }
            for (let guid of product.getGuids()) {
                this.installedGuidsByMajorVersion.get(productMajorVersion).add(guid.toLowerCase());
            }
        }
    }
    getInstalledGuids(repositoryMajorVersion) {
        const guids = new Set([
            ...(this.installedGuidsByMajorVersion.get(repositoryMajorVersion) ?? []),
            ...(this.installedGuidsByMajorVersion.get(RELATED_PRODUCTS_MAJOR_VERSION) ?? [])
        ]);
        return guids;
    }
    getGuidsByVersionID(versionID) {
        if (!this.guidsByVersionIDs.has(versionID)) {
            throw new Error(`ProductsGuidsStore::getKnownGuidsForVersionID was called with an unknown versionID ${versionID}`);
        }
        return this.guidsByVersionIDs.get(versionID);
    }
}
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("ProductGuidsStore::update")
], ProductGuidsStore.prototype, "update", null);
exports.productGuidsStore = new ProductGuidsStore();
