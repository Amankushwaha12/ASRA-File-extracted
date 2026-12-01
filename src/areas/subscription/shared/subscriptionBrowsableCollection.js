"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubscriptionBrowsableCollection = void 0;
const session_1 = require("../../../session/session");
const devicesService_1 = require("../../../services/devices/devicesService");
const common_1 = require("../../../session/common");
const common_2 = require("../../shared/common");
const types_1 = require("../../../services/configuration/user/types");
const types_2 = require("../../../services/configuration/central/types");
const common_3 = require("../../../products/common");
const common_4 = require("../../products/common");
const types_3 = require("../../../services/devices/types");
const utils_1 = require("../../utils");
const subscriptionUpdates_1 = require("./subscriptionUpdates");
class SubscriptionBrowsableCollection {
    constructor() {
        this.licenses = [];
        this.sampleLibraryOptions = types_1.eSampleLibraryOptions.none;
        this.internalMetadata = { ...subscriptionUpdates_1.EMPTY_DATA };
        this.internalHighTier = null;
        this.missingSamplesByParentProduct = new Set();
        this.binaryUpdates = [];
        this.newContent = [];
        this.atbUpdates = [];
        this.products = [];
    }
    update(products) {
        this.clearData();
        let connectedDevices = new Set(devicesService_1.devicesService.physicalDevices.map(d => d.id));
        let updates = (0, subscriptionUpdates_1.computeSubscriptionUpdates)(products, connectedDevices);
        this.products.push(...updates.sbsProducts);
        this.internalHighTier = updates.highTier;
        this.binaryUpdates.push(...updates.binaryUpdates);
        this.newContent.push(...updates.newContent);
        this.atbUpdates.push(...updates.atbUpdates);
        this.internalMetadata = updates.metadata;
        updates.missingSamplesByParentProduct.forEach(p => this.missingSamplesByParentProduct.add(p));
        if (this.internalHighTier) {
            for (let sbsProduct of this.products) {
                let sbsProductActivatedOnThisMachine = sbsProduct.licenses.some(l => l.deviceType === types_3.eDeviceType.computer && devicesService_1.devicesService.isDeviceConnected(l.deviceID));
                for (let license of sbsProduct.licenses) {
                    if (!this.metadata.activated && connectedDevices.has(license.deviceID)) {
                        this.internalMetadata = { ...this.metadata, activated: true };
                    }
                    if (license.userGuid !== session_1.session.currentUserGuid) {
                        continue;
                    }
                    if (!this.metadata.canBeActivated && license.canBeActivated && !sbsProductActivatedOnThisMachine) {
                        this.internalMetadata = { ...this.metadata, canBeActivated: true };
                    }
                    let currentLicenseIsActivated = license.deviceID !== common_1.CLOUD_DEVICE.id;
                    let onOtherMachine = currentLicenseIsActivated && !connectedDevices.has(license.deviceID);
                    let licenseWithMetadata = {
                        activatedOnOtherMachine: onOtherMachine,
                        activatedOnThisMachine: currentLicenseIsActivated && !onOtherMachine,
                        canBeActivated: license.canBeActivated,
                        deviceID: license.deviceID,
                        deviceNickname: devicesService_1.devicesService.getDeviceNickname({ id: license.deviceID, name: "" }),
                        myLicense: true,
                        deviceType: license.deviceType,
                        existOnDisk: currentLicenseIsActivated && !onOtherMachine,
                        expiration: license.expiration,
                        autoRenews: license.autoRenews,
                        renewDate: license.renewDate,
                        clientProductID: license.clientProductID,
                        warrantyEndDate: license.warrantyEndDate,
                        updateEligibility: license.updateEligibility,
                        expirationDateString: (0, common_2.licenseExpirationDateToLabel)(license.renewDate ?? license.expiration, license.autoRenews),
                        expirationDays: license.expirationDays,
                        filterHit: true,
                        id: license.id,
                        isBundle: sbsProduct.isBundle,
                        isFixed: license.isFixed,
                        isRecoverable: license.isRecoverable,
                        nonManageable: license.isFixed && currentLicenseIsActivated,
                        product: sbsProduct,
                        selected: false,
                        licenseType: (0, common_2.getLicenseTypeAsString)(license),
                        version: license.licensedVersion,
                        versionID: license.versionID,
                        isSbs: license.isSbs,
                        isSBSPaymentIssue: license.isSBSPaymentIssue,
                        cmsOrderID: license.cmsOrderID,
                    };
                    this.licenses.push(licenseWithMetadata);
                }
            }
            this.internalMetadata = { ...this.metadata, activatedTier: this.getActivatedTier() };
        }
        this.licenses.sort((l1, l2) => {
            let result = l1.product.name.localeCompare(l2.product.name);
            if (!result && (!!l1.expiration || !!l2.expiration)) {
                if (!l1.expiration) {
                    result = 1;
                }
                else if (!l2.expiration) {
                    result = -1;
                }
                else {
                    result = l1.expiration.valueOf() - l2.expiration.valueOf();
                }
            }
            if (!result) {
                result = l1.id - l2.id;
            }
            return result;
        });
    }
    clearData() {
        [this.products, this.licenses, this.binaryUpdates, this.newContent, this.atbUpdates].forEach(arr => arr.splice(0, arr.length));
        this.internalMetadata = { ...subscriptionUpdates_1.EMPTY_DATA, highestInstallation: { ...subscriptionUpdates_1.EMPTY_INSTALLATIONS } };
        this.internalHighTier = null;
        this.missingSamplesByParentProduct.clear();
    }
    getSubscriptions() {
        return this.licenses;
    }
    toggleSamples(option) {
        this.sampleLibraryOptions = option;
    }
    getSampleOptions() {
        return this.sampleLibraryOptions;
    }
    getSamplesToInstall(selectedProduct) {
        let result = [];
        let sbsProduct = selectedProduct || this.internalHighTier;
        if (sbsProduct && this.sampleLibraryOptions !== types_1.eSampleLibraryOptions.none) {
            for (let rp of sbsProduct.relatedProducts) {
                if ((0, common_3.isRelatedProductSelectedByOptions)(rp, this.sampleLibraryOptions)) {
                    result.push((0, common_3.relatedProductTODummyProduct)(sbsProduct, rp));
                }
            }
        }
        return result;
    }
    getProductsToInstall(selectedProduct) {
        let result = [];
        if (selectedProduct) {
            result.push(selectedProduct);
            if ((0, utils_1.isSampleLibraryEnabled)())
                result.push(...this.getSamplesToInstall(selectedProduct));
        }
        else if (this.internalHighTier) {
            result.push(this.internalHighTier);
            if ((0, utils_1.isSampleLibraryEnabled)())
                result.push(...this.getSamplesToInstall());
        }
        return result;
    }
    get highTier() {
        return this.internalHighTier;
    }
    get metadata() {
        return this.internalMetadata;
    }
    getActivatedTier() {
        return Math.max(...this.licenses
            .filter(l => l.activatedOnThisMachine)
            .map(l => l.product.sbsTierType)) || types_2.eSubscriptionTier.none;
    }
    hasSelected() {
        return true;
    }
    getRequiredSpace(sbsProduct) {
        let productsSize = common_4.MIN_INSTALL_SIZE_FOR_CREATIVE_ACCESS;
        let samplesSize = this.getSamplesToInstall(sbsProduct).reduce((size, p) => size + p.installInfo.size, 0);
        return {
            products: productsSize, samples: samplesSize, total: productsSize + samplesSize
        };
    }
}
exports.SubscriptionBrowsableCollection = SubscriptionBrowsableCollection;
