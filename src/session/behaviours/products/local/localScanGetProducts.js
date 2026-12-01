"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LocalScanGetProducts = void 0;
const lodash_1 = require("lodash");
const types_1 = require("../../../types");
const logger_1 = require("../../../../services/log/logger");
const uniqueProductCollection_1 = require("../../../../products/uniqueProductCollection");
const promiseFactory_1 = require("../../../../services/async/promiseFactory");
const osService_1 = require("../../../../services/os/osService");
const types_2 = require("../../../../services/os/types");
const common_1 = require("../../../../services/version/common");
const types_3 = require("../../../../services/types");
const decorators_1 = require("../../../../services/decorators/decorators");
const centralSettings_1 = require("../../../../services/configuration/central/centralSettings");
const cacheablesProductsBehaviour_1 = require("../cacheablesProductsBehaviour");
const types_4 = require("../../../../products/types");
const relatedProductsStore_1 = require("../../../../products/stores/relatedProductsStore");
class LocalScanGetProducts extends cacheablesProductsBehaviour_1.CacheablesProductsBehaviour {
    constructor(linkHelper) {
        super();
        this.requestType = types_1.eGetProductsTypes.binaries;
        this.description = "Look for sample libraries";
        this.linkHelper = linkHelper;
    }
    async doGetProducts(_sessionData, _requestType) {
        let result = {
            products: [],
            licenseFiles: []
        };
        try {
            let uniqueProductCollection = new uniqueProductCollection_1.UniqueProductCollection();
            let config = await LocalScanGetProducts.getScanConfig();
            await this.scanForSampleLibraries(await osService_1.osService.search(config.samplesSearchPattern), (0, lodash_1.uniq)([...centralSettings_1.centralSettings.onlineProducts.map(o => o.repositoryKey), ...centralSettings_1.centralSettings.legacyProducts.map(p => p.repositoryKey)]), uniqueProductCollection);
            result.products.push(...uniqueProductCollection.getAll());
        }
        catch (e) {
            logger_1.logger.error("LocalScanGetProducts::getProducts failed", types_3.CentralError.parse(e));
        }
        return result;
    }
    static async getScanConfig() {
        let result;
        let cnf = await osService_1.osService.readJson(osService_1.osService.concatPath(osService_1.osService.appPath, "res", "data", "scan.json"));
        if (osService_1.osService.osType === types_2.eOSType.mac) {
            result = cnf.mac;
        }
        else if (osService_1.osService.osArchitecture === types_2.eOSArchitecture.x64) {
            result = cnf.win64;
        }
        else {
            result = cnf.win32;
        }
        return result;
    }
    async scanForSampleLibraries(paths, majorVersions, uniqueProductCollection) {
        logger_1.logger.verbose("localScanGetProducts::loadSamplesLocations possible samples", paths);
        return (0, promiseFactory_1.whenAll)(paths.map(path => Promise.resolve().then(() => {
            let productName = osService_1.osService.extractName(path);
            let foundRelatedProduct = relatedProductsStore_1.relatedProductStore.locateByName(productName);
            if (foundRelatedProduct) {
                for (let majorRepositoryVersion of majorVersions) {
                    let product = uniqueProductCollection.getOrCreate(foundRelatedProduct.relatedProductName, majorRepositoryVersion);
                    product.addGuids(foundRelatedProduct.relatedProductGuids);
                    if (product.productSource == types_4.eProductSource.psUnknown) {
                        product.productSource = types_4.eProductSource.psLocal;
                    }
                    product.isSampleLibrary = true;
                    product.installations.push({
                        installedVersion: (0, common_1.extractVersionFromString)(`${majorRepositoryVersion}`),
                        path: path,
                        size: foundRelatedProduct.installInfo.size
                    });
                }
            }
        })));
    }
}
exports.LocalScanGetProducts = LocalScanGetProducts;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("LocalScanGetProducts::doGetProducts")
], LocalScanGetProducts.prototype, "doGetProducts", null);
