"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CentralGetLicenseFiles = void 0;
const types_1 = require("../../../types");
const connection_1 = require("../../../../services/network/connection");
const logger_1 = require("../../../../services/log/logger");
const appInformationService_1 = require("../../../../services/appInformation/appInformationService");
const uniqueProductCollection_1 = require("../../../../products/uniqueProductCollection");
const common_1 = require("../../../../services/version/common");
const common_2 = require("../../../common");
const common_3 = require("../common");
const types_2 = require("../../../../services/types");
const common_4 = require("../../../../products/common");
const utils_1 = require("../../../../services/utils");
const decorators_1 = require("../../../../services/decorators/decorators");
const cacheablesProductsBehaviour_1 = require("../cacheablesProductsBehaviour");
const centralSettings_1 = require("../../../../services/configuration/central/centralSettings");
const centralRemoteConfiguration_1 = require("../../../../services/configuration/remote/centralRemoteConfiguration");
const types_3 = require("../../../../products/types");
const types_4 = require("../../../../services/configuration/central/types");
const common_5 = require("./common");
class CentralGetLicenseFiles extends cacheablesProductsBehaviour_1.CacheablesProductsBehaviour {
    constructor() {
        super();
        this.requestType = types_1.eGetProductsTypes.licenses;
        this.description = "My products";
        this.isAuthoritativeDeviceNameSource = true;
    }
    async doGetProducts(sessionData, _requestType) {
        let result = {
            licenseFiles: [],
            products: []
        };
        let getLicensesRequest = {
            TimeToken: sessionData.timeToken,
            UserGuid: sessionData.userGuid,
            ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version)
        };
        try {
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.getLicenseUri, getLicensesRequest);
            logger_1.logger.verbose(`${this.constructor.name}::getProducts returned`);
            (0, utils_1.globalize)(response.oResult, "licenseFiles");
            let aggregatedProducts = new uniqueProductCollection_1.UniqueProductCollection();
            let licenseFiles = [];
            if (!response.IsSuccess) {
                logger_1.logger.error(`${this.constructor.name}::getProducts failed to get client licenses`);
            }
            else if (response.oResult) {
                for (let lf of response.oResult) {
                    licenseFiles.push(this.licenseFileToSessionLicenseFile(lf, aggregatedProducts));
                }
            }
            result.licenseFiles.push(...licenseFiles);
            result.products.push(...aggregatedProducts.getAll());
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::getProducts failed`, types_2.CentralError.parse(e));
        }
        return result;
    }
    licenseFileToSessionLicenseFile(licenseFile, aggregatedUniqueProducts) {
        if (!licenseFile.Device || !licenseFile.Device.DeviceType) {
            throw Error("CentralGetLicenseFiles::licenseFileToSessionLicenseFile invalid license data, no device was specified");
        }
        let userGuid = licenseFile.Device.ClientID || "";
        let licenseFileUniqueProducts = new uniqueProductCollection_1.UniqueProductCollection();
        let deviceType = (0, common_2.stringToDeviceType)(licenseFile.Device.DeviceType.DeviceType || "");
        let result = {
            userGuid: userGuid,
            deviceID: licenseFile.Device.DeviceID || "",
            deviceName: licenseFile.Device.DeviceName || "",
            deviceType: deviceType,
            products: []
        };
        let date = (0, utils_1.getDatePartOnly)(new Date());
        if (licenseFile.Bundles) {
            for (let bundle of licenseFile.Bundles) {
                if (!bundle.BundleName) {
                    logger_1.logger.warn("CentralGetLicenseFiles::licenseFileToSessionLicenseFile skipped bundle", bundle.LicenseID);
                    continue;
                }
                let licenseVersion = (0, common_1.extractVersionFromString)(bundle.BundleVersion);
                let product = licenseFileUniqueProducts.getOrCreate(bundle.BundleName, licenseVersion.major);
                let expiration = bundle.BundleExpiration && bundle.BundleExpirationLong ? new Date(bundle.BundleExpiration) : common_4.NEVER_EXPIRED_DATE;
                let expired = expiration < date;
                let isFixed = bundle.IsStickyProduct;
                let deviceID = result.deviceID;
                let manageable = bundle.IsActivatable;
                let canBeActivated = manageable && deviceID === common_2.CLOUD_DEVICE.id;
                let isRecoverable = bundle.IsRecoverable && !isFixed;
                let warrantyEndDate = new Date(bundle.WarrantyEndDate);
                product.productSource = types_3.eProductSource.psServer;
                product.isBundle = true;
                this.loadData(product, bundle, bundle.BundleName, licenseFileUniqueProducts);
                product.licenses.push({
                    id: bundle.LicenseID,
                    licensedVersion: licenseVersion,
                    guid: "",
                    licenseType: bundle.BundleType,
                    expiration: expiration,
                    expirationDays: bundle.Days,
                    isExpired: expired,
                    existOnDisk: false,
                    deviceID: deviceID,
                    deviceType: deviceType,
                    userGuid: userGuid,
                    serialNumber: bundle.SerialNumber,
                    isRecoverable: isRecoverable,
                    lastRecoveryDate: bundle.LastRecoveryDate,
                    recoverableFrom: bundle.RecoverableSince,
                    isFixed: isFixed,
                    isSbs: bundle.IsSBS,
                    isApplication: bundle.IsApplication,
                    isSGApplication: bundle.IsSGApplication,
                    nonManageable: !manageable,
                    versionID: bundle.VersionID,
                    canBeActivated: canBeActivated,
                    parentSerial: bundle.BasedOnSlSerialNumber,
                    autoRenews: bundle.IsSBSAutoRenew,
                    renewDate: bundle.NextPaymentDate ? new Date(bundle.NextPaymentDate) : null,
                    clientName: "",
                    clientProductID: bundle.ClientProductID,
                    warrantyEndDate: (0, common_5.isDateValid)(warrantyEndDate) ? warrantyEndDate : null,
                    updateEligibility: bundle.UpdateEligibilityID,
                    updateEligibilityDesc: bundle.UpdateEligibilityDescription,
                    isSBSPaymentIssue: bundle.IsSBSPaymentIssue,
                    cmsOrderID: bundle.CmsOrderID,
                });
            }
        }
        if (licenseFile.Plugins) {
            for (let plugin of licenseFile.Plugins) {
                if (!plugin.DisplayName) {
                    logger_1.logger.warn("SessionGetProducts::addLicensedProductsToCollection skipped plugin", plugin.LicenseID);
                    continue;
                }
                let licenseVersion = (0, common_1.extractVersionFromString)(plugin.Version);
                let product = licenseFileUniqueProducts.getOrCreate(plugin.DisplayName, licenseVersion.major);
                let expiration = plugin.Expiration && plugin.ExpirationLong ? new Date(plugin.Expiration) : common_4.NEVER_EXPIRED_DATE;
                let expired = expiration < date;
                let isFixed = plugin.IsStickyProduct;
                let deviceID = result.deviceID;
                let manageable = plugin.IsActivatable;
                let canBeActivated = manageable && !expired && deviceID === common_2.CLOUD_DEVICE.id;
                let isRecoverable = plugin.IsRecoverable && !isFixed;
                let warrantyEndDate = new Date(plugin.WarrantyEndDate);
                product.productSource = types_3.eProductSource.psServer;
                this.loadData(product, plugin, plugin.DisplayName, licenseFileUniqueProducts);
                product.licenses.push({
                    id: plugin.LicenseID,
                    licensedVersion: licenseVersion,
                    guid: plugin.LicenseGUID,
                    licenseType: plugin.Type,
                    expiration: expiration,
                    expirationDays: plugin.ExpirationDays,
                    isExpired: expired,
                    existOnDisk: false,
                    deviceID: deviceID,
                    deviceType: deviceType,
                    userGuid: userGuid,
                    serialNumber: plugin.SerialNumber,
                    isRecoverable: isRecoverable,
                    lastRecoveryDate: plugin.LastRecoveryDate,
                    recoverableFrom: plugin.RecoverableSince,
                    isFixed: isFixed,
                    isSbs: plugin.IsSBS,
                    isApplication: plugin.IsApplication,
                    isSGApplication: plugin.IsSGApplication,
                    nonManageable: !manageable,
                    versionID: plugin.VersionID,
                    canBeActivated: canBeActivated,
                    parentSerial: plugin.BasedOnSlSerialNumber,
                    autoRenews: plugin.IsSBSAutoRenew,
                    renewDate: plugin.NextPaymentDate ? new Date(plugin.NextPaymentDate) : null,
                    clientProductID: plugin.ClientProductID,
                    warrantyEndDate: (0, common_5.isDateValid)(warrantyEndDate) ? warrantyEndDate : null,
                    updateEligibility: plugin.UpdateEligibilityID,
                    updateEligibilityDesc: plugin.UpdateEligibilityDescription
                });
            }
        }
        result.products.push(...licenseFileUniqueProducts.getAll());
        aggregatedUniqueProducts.union(licenseFileUniqueProducts);
        return result;
    }
    loadData(product, license, displayName, collection) {
        product.availability = types_3.eAvailability.external;
        product.keys.productID = license.ProductId;
        product.keys.typeLessProductID = license.TypeLessProduct.TypeLessProductId;
        product.isApplication = license.IsApplication;
        product.isSGApplication = license.IsSGApplication;
        product.isVmRequired = license.IsVMRequired;
        product.isAioRequired = license.IsAIORequired;
        product.isAioAllowed = license.IsAIOAllowed;
        product.isVenueAllowed = license.IsVenueAllowed;
        product.isRosettaRequired = license.IsRosettaRequired;
        product.isLicenseOnly = license.IsLicenseOnly;
        if (license?.IsSBSHighestTier) {
            product.sbsTierType = types_4.eSubscriptionTier.full;
        }
        else if (license.IsCreativeAccess) {
            product.sbsTierType = types_4.eSubscriptionTier.partial;
        }
        else if (license.IsSBS) {
            if (product.isBundle) {
                product.sbsTierType = types_4.eSubscriptionTier.singleBundle;
            }
            else {
                product.sbsTierType = types_4.eSubscriptionTier.singlePlugin;
            }
        }
        let isAvailableOnline = license.IsInstallable && product.repositoryKey >= centralSettings_1.centralSettings.onlineProducts.at(0).repositoryKey;
        if (isAvailableOnline) {
            (0, common_3.addOnlineInstallSource)(product);
        }
        if (centralSettings_1.centralSettings.legacyProducts.some(r => r.repositoryKey === product.repositoryKey)) {
            product.isLegacy = true;
        }
        if (!!license.TypeLessProduct.ImageFileName) {
            product.imageFileName = license.TypeLessProduct.ImageFileName;
        }
        if (license.ProductRelations) {
            product.relatedProducts.push(...(0, common_3.mapProductRelations)(product, license.ProductRelations));
            if (isAvailableOnline) {
                for (let rp of product.relatedProducts) {
                    (0, common_3.addRelatedProductToUniqueCollection)(rp, product, collection);
                }
            }
        }
        if (!product.aliases.find(alias => alias === displayName)) {
            product.aliases.push(displayName);
        }
        if (!product.serverVersion.versionID) {
            product.serverVersion.versionID = license.VersionID;
        }
    }
}
exports.CentralGetLicenseFiles = CentralGetLicenseFiles;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("CentralGetLicenseFiles::doGetProducts")
], CentralGetLicenseFiles.prototype, "doGetProducts", null);
