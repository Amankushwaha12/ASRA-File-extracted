"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WleGetLicensedProducts = void 0;
const types_1 = require("../../../types");
const wleService_1 = require("../../../../services/wle/wleService");
const logger_1 = require("../../../../services/log/logger");
const types_2 = require("../../../../services/types");
const decorators_1 = require("../../../../services/decorators/decorators");
const cacheablesProductsBehaviour_1 = require("../cacheablesProductsBehaviour");
const osService_1 = require("../../../../services/os/osService");
const centralSettings_1 = require("../../../../services/configuration/central/centralSettings");
const types_3 = require("../../../../services/devices/types");
const devicesService_1 = require("../../../../services/devices/devicesService");
const centralRemoteConfiguration_1 = require("../../../../services/configuration/remote/centralRemoteConfiguration");
class WleGetLicensedProducts extends cacheablesProductsBehaviour_1.CacheablesProductsBehaviour {
    constructor() {
        super(...arguments);
        this.requestType = types_1.eGetProductsTypes.licenses;
        this.description = "WLE licenses scan";
    }
    async doGetProducts(sessionData, _requestType) {
        let result = {
            products: [],
            licenseFiles: []
        };
        if (!wleService_1.wleService.wleAvailable) {
            return result;
        }
        try {
            let devicesToSync = [...devicesService_1.devicesService.physicalDevices];
            if (devicesToSync.length > 0) {
                if (sessionData.loggedIn) {
                    await wleService_1.wleService.sync(sessionData.userGuid, devicesToSync);
                }
            }
            let mainDevice = [...devicesService_1.devicesService.physicalDevices.filter(d => d.type === types_3.eDeviceType.computer)][0];
            if (osService_1.osService.metadata.isAIO && mainDevice) {
                if (!centralSettings_1.centralSettings.lv1OwnerUserGuid) {
                    let lv1OwnerUserInfo = await centralRemoteConfiguration_1.centralRemoteConfiguration.getAioOwnerUserInfo(sessionData, mainDevice.id);
                    centralSettings_1.centralSettings.setLv1OwnerUserGuid(lv1OwnerUserInfo.userGuid);
                }
                if (centralSettings_1.centralSettings.lv1OwnerUserGuid && centralSettings_1.centralSettings.lv1OwnerUserGuid !== sessionData.userGuid) {
                    await wleService_1.wleService.sync(centralSettings_1.centralSettings.lv1OwnerUserGuid, [mainDevice]);
                }
            }
            let licenseFiles = await wleService_1.wleService.getLicenseFiles();
            for (let lf of licenseFiles) {
                result.licenseFiles.push(lf);
                result.products.push(...lf.products);
            }
        }
        catch (e) {
            logger_1.logger.error("WleGetLicensedProducts::getProducts failed", types_2.CentralError.parse(e));
        }
        return result;
    }
}
exports.WleGetLicensedProducts = WleGetLicensedProducts;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("WleGetLicensedProducts::doGetProducts")
], WleGetLicensedProducts.prototype, "doGetProducts", null);
