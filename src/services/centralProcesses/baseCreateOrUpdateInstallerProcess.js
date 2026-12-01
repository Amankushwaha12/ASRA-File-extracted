"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseCreateOrUpdateInstallerProcess = void 0;
const baseCentralProductProcess_1 = require("./baseCentralProductProcess");
const offlineInstallerService_1 = require("../offlineInstaller/offlineInstallerService");
const logger_1 = require("../log/logger");
const centralSettings_1 = require("../configuration/central/centralSettings");
const appInformationService_1 = require("../appInformation/appInformationService");
const translation_1 = require("../translation/translation");
const types_1 = require("../os/types");
const common_1 = require("./common");
const types_2 = require("../instl/types");
const common_2 = require("../configuration/central/common");
const common_3 = require("../version/common");
const utils_1 = require("../utils");
class BaseCreateOrUpdateInstallerProcess extends baseCentralProductProcess_1.BaseCentralProductProcess {
    constructor(sessionData, installSource, products, sourceDevice, targetDevice, validators, targetOS, title, targetFolder) {
        super(sessionData, installSource, products, sourceDevice, targetDevice, validators, targetFolder, false, false);
        this.support = (0, common_1.createGenericUserInteractiveSupport)();
        this.requiresNetwork = true;
        this.targetOS = targetOS;
        this.title = title;
        this.targetFolder = targetFolder;
    }
    static async saveOfflineInstallerInfo(targetDevice, targetFolder, title, targetOS, sourceProducts) {
        let date = new Date();
        let shortDate = (0, utils_1.dateFormat)(date, centralSettings_1.centralSettings.dateOnlyFormat);
        let dummyDeviceForScan = { ...targetDevice, path: targetFolder, id: "$$dummy_device_id" };
        let foundInstallers = await offlineInstallerService_1.offlineInstallerService.scan(targetFolder, dummyDeviceForScan, false);
        let repositoryKeys = sourceProducts.map(sp => sp.repositoryKey);
        let winVersion = (0, common_3.versionMajorMinorFixToString)((0, common_2.getMinRequiredOSByRepositoryKeys)(types_1.eOSType.windows, repositoryKeys));
        let macVersion = (0, common_3.versionMajorMinorFixToString)((0, common_2.getMinRequiredOSByRepositoryKeys)(types_1.eOSType.mac, repositoryKeys));
        let installerInfo = {
            metadata: {
                winVersion: winVersion,
                macVersion: macVersion,
                centralVersion: (0, common_3.versionToString)(appInformationService_1.appInformationService.version),
                autoStart: false,
                installEngineType: types_2.eInstallEngineType.latest,
                title: title || translation_1.translation.PRODUCTS__UNTITLED_INSTALLER_TITLE,
                created: (0, utils_1.dateFormat)(date, centralSettings_1.centralSettings.dateOnlyFormat),
                version: 1
            },
            macProducts: [],
            winProducts: [],
            folder: targetFolder,
            device: targetDevice
        };
        let targetProducts = (targetOS === types_1.eOSType.mac ? installerInfo.macProducts : installerInfo.winProducts);
        for (let p of sourceProducts) {
            targetProducts.push({
                name: p.name,
                repositoryKey: p.repositoryKey,
                guids: p.guids,
                version: p.version.major,
                versionID: p.versionID,
                productID: p.productID,
                typeLessProductID: p.typeLessProductID,
                imageFileName: p.imageFileName,
                isBundle: p.isBundle,
                isApplication: p.isApplication,
                isSGApplication: p.isSGApplication,
                isSGDriver: p.isSGDriver,
                sbsTierType: p.sbsTierType,
                created: shortDate,
                relatedProducts: p.relatedProducts,
                installInfo: p.installInfo,
                isRosettaRequired: p.isRosettaRequired,
                isVmRequired: p.isVmRequired,
                isAioRequired: p.isAioRequired,
                isAioAllowed: p.isAioAllowed,
                isVenueAllowed: p.isVenueAllowed
            });
        }
        if (foundInstallers.length !== 0) {
            if (foundInstallers.length > 1) {
                logger_1.logger.warn(`${this.constructor.name}::doPerform found more than one installer in for merging, ignoring all but the first`);
            }
            let previousInstallerInfo = foundInstallers[0];
            BaseCreateOrUpdateInstallerProcess.mergeInstallerProducts(installerInfo, previousInstallerInfo, "winProducts");
            BaseCreateOrUpdateInstallerProcess.mergeInstallerProducts(installerInfo, previousInstallerInfo, "macProducts");
        }
        return await offlineInstallerService_1.offlineInstallerService.saveInstallerInfoToPath(targetFolder, installerInfo);
    }
    static mergeInstallerProducts(newInstaller, previousInstallerInfo, key) {
        for (let product of previousInstallerInfo[key]) {
            if (newInstaller[key].find(p => p.productID === product.productID)) {
                continue;
            }
            newInstaller[key].push(product);
        }
    }
}
exports.BaseCreateOrUpdateInstallerProcess = BaseCreateOrUpdateInstallerProcess;
