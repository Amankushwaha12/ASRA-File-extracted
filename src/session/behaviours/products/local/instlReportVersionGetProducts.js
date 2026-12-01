"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstlReportVersionGetProducts = void 0;
const types_1 = require("../../../types");
const InstlWrapper_1 = require("../../../../services/instl/InstlWrapper");
const uniqueProductCollection_1 = require("../../../../products/uniqueProductCollection");
const logger_1 = require("../../../../services/log/logger");
const common_1 = require("../../../../services/instl/common");
const types_2 = require("../../../../products/types");
const types_3 = require("../../../../services/types");
const decorators_1 = require("../../../../services/decorators/decorators");
const cacheablesProductsBehaviour_1 = require("../cacheablesProductsBehaviour");
const common_2 = require("../../../../products/common");
class InstlReportVersionGetProducts extends cacheablesProductsBehaviour_1.CacheablesProductsBehaviour {
    constructor() {
        super(...arguments);
        this.requestType = types_1.eGetProductsTypes.binaries;
        this.description = "Report versions";
    }
    async doGetProducts(sessionData, _requestType) {
        let result = { products: [], licenseFiles: [] };
        try {
            let reportedBinaries = await InstlWrapper_1.instlWrapper.reportVersions(sessionData);
            let uniqueProductCollection = new uniqueProductCollection_1.UniqueProductCollection();
            for (let reportedBinary of reportedBinaries) {
                let product = InstlReportVersionGetProducts.getProductFromReportedBinary(reportedBinary, uniqueProductCollection);
                product.productSource = types_2.eProductSource.psLocal;
                product.isApplication = reportedBinary.uninstallGuid === common_2.UNINSTALL_GUIDS.applications;
                product.isInfra = reportedBinary.uninstallGuid !== common_2.UNINSTALL_GUIDS.applications && reportedBinary.uninstallGuid !== common_2.UNINSTALL_GUIDS.plugins;
                if (reportedBinary.installedBinary) {
                    product.installations.push({
                        installedVersion: reportedBinary.installedBinary,
                        size: 0
                    });
                }
                if (reportedBinary.latestBinary) {
                    product.serverVersion.binaryVersion = reportedBinary.latestBinary;
                }
            }
            result.products.push(...uniqueProductCollection.getAll());
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::getProducts error has occurred`, types_3.CentralError.parse(e).message);
        }
        return result;
    }
    static getProductFromReportedBinary(reportedBinary, uniqueProductCollection) {
        let name = reportedBinary.name;
        let result;
        if (name === common_1.INSTL_NO_VALUE) {
            let matches = STRIP_IID_REGEX.exec(reportedBinary.iid);
            if (matches && matches.length > 1) {
                name = matches[1].replace(common_1.INSTL_NO_VALUE, "");
            }
        }
        result = uniqueProductCollection.getOrCreate(name, reportedBinary.repositoryKey);
        if (reportedBinary.guid && reportedBinary.guid !== common_1.INSTL_NO_VALUE) {
            result.addGuids([reportedBinary.guid]);
        }
        return result;
    }
}
exports.InstlReportVersionGetProducts = InstlReportVersionGetProducts;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("InstlReportVersionGetProducts::doGetProducts")
], InstlReportVersionGetProducts.prototype, "doGetProducts", null);
const STRIP_IID_REGEX = /(.*)(?:_IID)/;
