"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CentralGetInstallableProducts = void 0;
const types_1 = require("../../../types");
const appInformationService_1 = require("../../../../services/appInformation/appInformationService");
const connection_1 = require("../../../../services/network/connection");
const logger_1 = require("../../../../services/log/logger");
const uniqueProductCollection_1 = require("../../../../products/uniqueProductCollection");
const common_1 = require("../common");
const types_2 = require("../../../../services/types");
const utils_1 = require("../../../../services/utils");
const decorators_1 = require("../../../../services/decorators/decorators");
const types_3 = require("../../../../services/version/types");
const cacheablesProductsBehaviour_1 = require("../cacheablesProductsBehaviour");
const centralRemoteConfiguration_1 = require("../../../../services/configuration/remote/centralRemoteConfiguration");
const common_2 = require("../../../../services/version/common");
const centralSettings_1 = require("../../../../services/configuration/central/centralSettings");
const types_4 = require("../../../../services/configuration/central/types");
const types_5 = require("../../../../products/types");
class CentralGetInstallableProducts extends cacheablesProductsBehaviour_1.CacheablesProductsBehaviour {
    constructor() {
        super();
        this.requestType = types_1.eGetProductsTypes.installables;
        this.description = "All products";
    }
    async doGetProducts(sessionData, _requestType) {
        let result = {
            licenseFiles: [],
            products: []
        };
        let request = {
            TimeToken: sessionData.timeToken,
            UserGuid: sessionData.userGuid,
            ClientAppVersion: (0, common_2.versionToString)(appInformationService_1.appInformationService.version)
        };
        try {
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.getInstallableProductsUri, request);
            (0, utils_1.globalize)(response.oResult, "installables");
            if (!response || !response.oResult || !response.oResult.length) {
                logger_1.logger.error("CentralGetInstallableProducts::getInstallableProducts server responded - error or no data", response);
            }
            else {
                logger_1.logger.verbose("CentralGetInstallableProducts::getInstallableProducts server responded");
                let uniqueProducts = new uniqueProductCollection_1.UniqueProductCollection();
                for (let installableProduct of response.oResult) {
                    for (let supportedVersion of installableProduct.SupportedVersions) {
                        let product = uniqueProducts.getOrCreate(supportedVersion.DisplayName, supportedVersion.MajorVersion);
                        product.productSource = types_5.eProductSource.psServer;
                        product.repositoryKey = supportedVersion.RepositoryMajorVersion || supportedVersion.MajorVersion;
                        product.isAioAllowed = installableProduct.IsAIOAllowed;
                        product.isVenueAllowed = installableProduct.IsVenueAllowed;
                        product.serverVersion.licenseVersion = new types_3.Version(supportedVersion.MajorVersion, supportedVersion.MinorVersion, 0, 0);
                        product.serverVersion.versionID = supportedVersion.VersionID;
                        supportedVersion.AvailableInnerVersions?.forEach(versionID => product.serverVersion.additionalAvailableVersions.add(versionID));
                        product.keys.productID = installableProduct.ProductId;
                        product.keys.typeLessProductID = installableProduct.TypeLessProductId;
                        product.imageFileName = installableProduct.ImageFileName;
                        product.isApplication = installableProduct.IsApplication;
                        product.isSGApplication = installableProduct.IsSGApplication;
                        product.isRosettaRequired = supportedVersion.IsRosettaRequired;
                        product.isSGDriver = installableProduct.IsSGDriver;
                        product.isAioRequired = installableProduct.IsAIORequired;
                        product.isVmRequired = installableProduct.IsVMRequired;
                        product.isBundle = installableProduct.IsBundle;
                        product.isPromoted = !!installableProduct.IsPromoted;
                        product.isHidden = installableProduct.IsHidden;
                        if (installableProduct.IsSBSHighestTier) {
                            product.sbsTierType = types_4.eSubscriptionTier.full;
                        }
                        else if (installableProduct.IsCreativeAccess) {
                            product.sbsTierType = types_4.eSubscriptionTier.partial;
                        }
                        if (!!installableProduct.StorePage) {
                            product.storePage = installableProduct.StorePage;
                        }
                        let isAvailableOnline = product.repositoryKey >= centralSettings_1.centralSettings.onlineProducts.at(0).repositoryKey;
                        if (isAvailableOnline) {
                            (0, common_1.addOnlineInstallSource)(product);
                        }
                        if (installableProduct.ProductRelations) {
                            product.relatedProducts.push(...(0, common_1.mapProductRelations)(product, installableProduct.ProductRelations));
                            if (isAvailableOnline) {
                                for (let rp of product.relatedProducts) {
                                    (0, common_1.addRelatedProductToUniqueCollection)(rp, product, uniqueProducts);
                                }
                            }
                        }
                        if (!product.aliases.find(alias => alias === supportedVersion.DisplayName)) {
                            product.aliases.push(supportedVersion.DisplayName);
                        }
                        product.availability = types_5.eAvailability.external;
                    }
                }
                result.products.push(...uniqueProducts.getAll());
            }
        }
        catch (e) {
            logger_1.logger.error("CentralGetInstallableProducts::getProducts failed", types_2.CentralError.parse(e));
        }
        return result;
    }
}
exports.CentralGetInstallableProducts = CentralGetInstallableProducts;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("CentralGetInstallableProducts::doGetProducts")
], CentralGetInstallableProducts.prototype, "doGetProducts", null);
