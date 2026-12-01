"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowsableProductCollection = void 0;
const types_1 = require("./types");
const types_2 = require("../../products/types");
const common_1 = require("../../products/common");
const types_3 = require("../shared/types");
const session_1 = require("../../session/session");
const common_2 = require("../../services/version/common");
const devicesService_1 = require("../../services/devices/devicesService");
const common_3 = require("../../session/common");
const types_4 = require("../../services/devices/types");
const common_4 = require("../shared/common");
const logger_1 = require("../../services/log/logger");
const userSettings_1 = require("../../services/configuration/user/userSettings");
const common_5 = require("./common");
const osService_1 = require("../../services/os/osService");
const types_5 = require("../../services/configuration/user/types");
const types_6 = require("../../services/configuration/central/types");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const utils_1 = require("../../services/utils");
const relatedProductsStore_1 = require("../../products/stores/relatedProductsStore");
const utils_2 = require("../utils");
const fuzzySearch_1 = require("../shared/fuzzySearch");
class BrowsableProductCollection {
    constructor(alwaysToggleDefaults) {
        this.internalProducts = [];
        this.alwaysToggleDefaults = alwaysToggleDefaults;
    }
    get count() {
        return this.internalProducts.length;
    }
    getProducts(filter) {
        let result = [];
        let versionOrAppFilter = filter.versionOrApplication[filter.group];
        let processedFilter = { ...filter, freeText: (filter.freeText || "").toLocaleLowerCase() };
        fuzzySearch_1.fuzzySearch.freeText = processedFilter.freeText;
        for (let productWithMetadata of this.internalProducts) {
            productWithMetadata.metadata.filterHit = this.isFilterHit(productWithMetadata, processedFilter, versionOrAppFilter);
            if (filter.freeText && productWithMetadata.metadata.filterHit && !productWithMetadata.metadata.selected) {
                productWithMetadata.metadata.filterHit = fuzzySearch_1.fuzzySearch.scoreItem(productWithMetadata);
            }
            result.push(productWithMetadata);
        }
        let columnSort = this.getSortMethod(filter);
        let sortMethod = (filter.freeText && filter.sorting.sortType === types_1.eProductsViewSortType.name)
            ? fuzzySearch_1.FuzzySearch.getSortMethod(columnSort)
            : columnSort;
        return result.sort(sortMethod);
    }
    isFilterHit(productWithMetadata, filter, versionOrAppFilter) {
        let filterHit = true;
        if (this.isUpdateHit(productWithMetadata, versionOrAppFilter)) {
            return true;
        }
        if (productWithMetadata.metadata.availability !== types_2.eAvailability.external) {
            filterHit = false;
        }
        else if (productWithMetadata.metadata.selected) {
        }
        else if ([types_1.eProductsGroupType.creativeAccess, types_1.eProductsGroupType.applications].includes(filter.group) &&
            !productWithMetadata.metadata.installable && !productWithMetadata.metadata.licensedForMe) {
            filterHit = false;
        }
        else if (filter.group === types_1.eProductsGroupType.myProducts && !productWithMetadata.metadata.licensedForMe) {
            filterHit = false;
        }
        else if (filter.licensed && !productWithMetadata.metadata.isLicensed) {
            filterHit = false;
        }
        else if (filter.activated && !productWithMetadata.metadata.activated) {
            filterHit = false;
        }
        else if (filter.actionRequired && !productWithMetadata.metadata.actionRequired) {
            filterHit = false;
        }
        else if (filter.existOnThisMachine && !productWithMetadata.metadata.existOnThisMachine) {
            filterHit = false;
        }
        else if (filter.group === types_1.eProductsGroupType.allProducts && !productWithMetadata.metadata.installable) {
            filterHit = false;
        }
        else if (filter.group === types_1.eProductsGroupType.uninstall && (!productWithMetadata.metadata.canBeUninstalled ||
            productWithMetadata.metadata.isSGApplication ||
            productWithMetadata.metadata.isBundle && !productWithMetadata.metadata.licensedForMe &&
                !productWithMetadata.metadata.isInstalled)) {
            filterHit = false;
        }
        else if (versionOrAppFilter.showPlugins.length > 0
            || versionOrAppFilter.showSoundGridApplications
            || versionOrAppFilter.showPluginSubscriptions
            || versionOrAppFilter.showApplicationSubscriptions
            || versionOrAppFilter.showUpdates) {
            filterHit = this.isApplicationOrMajorVersionHit(productWithMetadata, versionOrAppFilter);
        }
        else {
        }
        return filterHit;
    }
    isApplicationOrMajorVersionHit(productWithMetadata, versionOrAppFilter) {
        let isApplicationOrMajorVersionHit = false;
        if (productWithMetadata.metadata.isApplication &&
            (versionOrAppFilter.showSoundGridApplications && productWithMetadata.metadata.isSGApplication) &&
            !(centralSettings_1.centralSettings.illugenVersionID && productWithMetadata.metadata.serverVersionID === centralSettings_1.centralSettings.illugenVersionID)) {
            isApplicationOrMajorVersionHit = true;
        }
        if (productWithMetadata.metadata.sbsTierType &&
            ((!productWithMetadata.metadata.isApplication && versionOrAppFilter.showPluginSubscriptions) ||
                (productWithMetadata.metadata.isApplication && versionOrAppFilter.showApplicationSubscriptions))) {
            if ([types_6.eSubscriptionTier.partial, types_6.eSubscriptionTier.full].includes(productWithMetadata.metadata.sbsTierType)) {
                if (productWithMetadata.product.majorVersion === centralSettings_1.centralSettings.maxReleasedVersion) {
                    isApplicationOrMajorVersionHit = true;
                }
                if (versionOrAppFilter.showPlugins.includes(productWithMetadata.metadata.repositoryKey)) {
                    isApplicationOrMajorVersionHit = true;
                }
            }
            else {
                isApplicationOrMajorVersionHit = true;
            }
        }
        if (!productWithMetadata.metadata.isApplication && !versionOrAppFilter.showPluginSubscriptions &&
            versionOrAppFilter.showPlugins.includes(productWithMetadata.metadata.repositoryKey) &&
            [types_6.eSubscriptionTier.partial, types_6.eSubscriptionTier.full].includes(productWithMetadata.metadata.sbsTierType) &&
            productWithMetadata.product.majorVersion < centralSettings_1.centralSettings.maxReleasedVersion) {
            isApplicationOrMajorVersionHit = true;
        }
        if (!productWithMetadata.metadata.isApplication && !productWithMetadata.metadata.sbsTierType &&
            versionOrAppFilter.showPlugins.includes(productWithMetadata.metadata.repositoryKey)) {
            isApplicationOrMajorVersionHit = true;
        }
        if (productWithMetadata.metadata.serverVersionID === centralSettings_1.centralSettings.illugenVersionID && versionOrAppFilter.showPluginSubscriptions) {
            isApplicationOrMajorVersionHit = true;
        }
        return isApplicationOrMajorVersionHit;
    }
    isUpdateHit(productWithMetadata, versionOrAppFilter) {
        let metadata = productWithMetadata.metadata;
        return metadata.hasBinaryUpdate && metadata.availability === types_2.eAvailability.external && versionOrAppFilter.showUpdates;
    }
    getProductsToInstall() {
        let result = [];
        let selected = this.getSelected();
        for (let selectedProductMetadata of selected) {
            result.push(selectedProductMetadata.product);
            if ((0, utils_2.isSampleLibraryEnabled)() && selectedProductMetadata.metadata.selectedSampleTypes.size > 0) {
                for (let rp of selectedProductMetadata.product.relatedProducts) {
                    if ((0, common_1.isRelatedProductSelectedByTypes)(rp, selectedProductMetadata.metadata.selectedSampleTypes, selectedProductMetadata.product.relatedProducts)) {
                        result.push((0, common_1.relatedProductTODummyProduct)(selectedProductMetadata.product, rp));
                    }
                }
            }
        }
        return result;
    }
    getProductsToUninstall() {
        return this.getSelected().map(p => p.product);
    }
    getSelected() {
        return this.internalProducts.filter(bp => bp.metadata.selected);
    }
    getInstalled() {
        return this.internalProducts.filter(ip => ip.metadata.isInstalled).map(p => p.product);
    }
    hasSelected() {
        return this.internalProducts.some(p => p.metadata.selected);
    }
    hasUnselectedWithCurrentFilter() {
        return this.internalProducts.some(p => p.metadata.filterHit && !p.metadata.selected);
    }
    isEmptyWithCurrentFilter() {
        return !this.internalProducts.some(p => p.metadata.filterHit);
    }
    unselectAll() {
        let timestamp = new Date();
        let selectedProducts = this.getSelected();
        for (let bp of this.internalProducts) {
            this.unselectProduct(bp, timestamp, selectedProducts);
        }
        this.updateCoveredRelatedProducts();
    }
    selectAll(handleDefaultLicenses) {
        let timestamp = new Date();
        let products = this.internalProducts
            .filter(bp => bp.metadata.installable)
            .sort((a, b) => b.metadata.majorVersion - a.metadata.majorVersion);
        let selectedProducts = [];
        for (let bp of products) {
            if (bp.metadata.isSGDriver && this.isOtherDriverSelected(bp)) {
                continue;
            }
            bp.metadata.selected = true;
            bp.metadata.timestamp = timestamp;
            if (handleDefaultLicenses) {
                BrowsableProductCollection.toggleLicenses(bp);
            }
            this.toggleDefaults(bp, selectedProducts);
            selectedProducts.push(bp);
        }
        this.updateCoveredRelatedProducts();
    }
    selectAllWithCurrentFilter(handleDefaultLicenses) {
        let timestamp = new Date();
        let products = this.internalProducts
            .filter(bp => bp.metadata.installable)
            .sort((a, b) => b.metadata.majorVersion - a.metadata.majorVersion);
        let selectedProducts = [];
        for (let bp of products) {
            let shouldSelect = bp.metadata.selected || bp.metadata.filterHit;
            if (shouldSelect && !bp.metadata.selected && bp.metadata.isSGDriver && this.isOtherDriverSelected(bp)) {
                shouldSelect = false;
            }
            bp.metadata.selected = shouldSelect;
            bp.metadata.timestamp = timestamp;
            if (handleDefaultLicenses) {
                BrowsableProductCollection.toggleLicenses(bp);
            }
            this.toggleDefaults(bp, selectedProducts);
            bp.metadata.selected && selectedProducts.push(bp);
        }
        this.updateCoveredRelatedProducts();
    }
    toggleProductSelection(productWithMetadata, handleDefaultLicenses, handleDefaults, selectedProducts) {
        let metadata = productWithMetadata.metadata;
        if (!metadata.selected && metadata.isSGDriver && this.isOtherDriverSelected(productWithMetadata)) {
            return;
        }
        metadata.selected = !metadata.selected;
        metadata.timestamp = new Date();
        if (handleDefaultLicenses || !metadata.selected) {
            BrowsableProductCollection.toggleLicenses(productWithMetadata);
        }
        if (handleDefaults || !metadata.selected) {
            this.toggleDefaults(productWithMetadata, selectedProducts);
        }
        if (!selectedProducts) {
            this.refreshDriverSelectionLock();
        }
    }
    toggleLicenseSelection(productWithMetadata, license) {
        let newLicenseSelectedStatus = !license.selected;
        let promotedLicense = undefined;
        for (let l of productWithMetadata.metadata.licensesMetadata) {
            l.selected = newLicenseSelectedStatus && l.id === license.id;
            promotedLicense = BrowsableProductCollection.getPreferredPromotedLicense(l, promotedLicense);
        }
        productWithMetadata.metadata.promotedLicense = promotedLicense;
        if (newLicenseSelectedStatus && !productWithMetadata.metadata.selected) {
            this.toggleProductSelection(productWithMetadata, true, true);
        }
        else {
        }
        productWithMetadata.metadata.timestamp = new Date();
    }
    static toggleLicenses(productWithMetadata) {
        let metadata = productWithMetadata.metadata;
        if (metadata.selected) {
            if (!metadata.licensesMetadata.some(l => l.selected)) {
                let maxActivatedVersion = BrowsableProductCollection.getMaxActivatedVersion(metadata.licensesMetadata);
                let freeLicenses = metadata.licensesMetadata.filter(l => l.canBeActivated &&
                    (!maxActivatedVersion || (0, common_2.compareVersions)(l.version, maxActivatedVersion) > 0));
                if (freeLicenses.length > 0) {
                    let licenseToActivate = freeLicenses[0];
                    if (productWithMetadata.metadata.promotedLicense) {
                        licenseToActivate = freeLicenses.find(l => l.id === productWithMetadata.metadata.promotedLicense?.id) ?? licenseToActivate;
                    }
                    licenseToActivate.selected = true;
                }
            }
        }
        else {
            let promotedLicense = undefined;
            for (let license of metadata.licensesMetadata) {
                license.selected = false;
                promotedLicense = BrowsableProductCollection.getPreferredPromotedLicense(license, promotedLicense);
            }
            productWithMetadata.metadata.promotedLicense = promotedLicense;
        }
    }
    toggleDefaults(productWithMetadata, selectedProducts) {
        if (productWithMetadata.product.relatedProducts.length === 0) {
            productWithMetadata.metadata.selectedSampleTypes = new Set();
            return;
        }
        if (productWithMetadata.metadata.selected && !this.areSamplesInSelectedProducts(productWithMetadata, selectedProducts)) {
            if (!userSettings_1.userSettings.advancedMode.handleRelatedProductsByDefault || !!osService_1.osService.hostType) {
                return;
            }
            if (!this.alwaysToggleDefaults && productWithMetadata.metadata.areSamplesInstalled) {
                return;
            }
            let separatedProducts = productWithMetadata.product.relatedProducts.filter(rp => (0, common_1.isSeparatedRelatedProduct)(rp));
            let defaultCandidates = separatedProducts.length > 0 ? separatedProducts : productWithMetadata.product.relatedProducts;
            let relatedTypes = new Set(defaultCandidates.map(rp => rp.installInfo.type));
            if (relatedTypes.has(types_5.eSampleLibraryOptions.sd)) {
                productWithMetadata.metadata.selectedSampleTypes = new Set([types_5.eSampleLibraryOptions.sd]);
            }
            else if (relatedTypes.has(types_5.eSampleLibraryOptions.hd)) {
                productWithMetadata.metadata.selectedSampleTypes = new Set([types_5.eSampleLibraryOptions.hd]);
            }
            else if (BrowsableProductCollection.allowMultipleSampleSelection(productWithMetadata.product.relatedProducts)) {
                productWithMetadata.metadata.selectedSampleTypes = relatedTypes;
            }
            else {
                productWithMetadata.metadata.selectedSampleTypes = new Set([defaultCandidates[0].installInfo.type]);
            }
        }
        else {
            productWithMetadata.metadata.selectedSampleTypes = new Set();
        }
        if (!selectedProducts) {
            this.updateCoveredRelatedProducts(productWithMetadata);
        }
    }
    toggleRelatedProductSelection(productWithMetadata, selectedType, internal) {
        let metadata = productWithMetadata.metadata;
        if (productWithMetadata.product.relatedProducts.length === 0) {
            return;
        }
        metadata.timestamp = new Date();
        let selectedTypes = new Set(metadata.selectedSampleTypes);
        if (BrowsableProductCollection.allowMultipleSampleSelection(productWithMetadata.product.relatedProducts)) {
            selectedTypes.has(selectedType) ? selectedTypes.delete(selectedType) : selectedTypes.add(selectedType);
        }
        else {
            selectedTypes = selectedTypes.has(selectedType) ? new Set() : new Set([selectedType]);
        }
        this.setRelatedProductSelection(productWithMetadata, selectedTypes, internal);
    }
    static allowMultipleSampleSelection(relatedProducts) {
        return (0, common_1.getButtonGroupType)(relatedProducts) === types_2.eButtonGroupType.press ||
            userSettings_1.userSettings.advancedMode.enableBothSampleTypesInstallation;
    }
    setRelatedProductSelection(productWithMetadata, selectedTypes, internal) {
        let metadata = productWithMetadata.metadata;
        metadata.selectedSampleTypes = selectedTypes;
        if (metadata.selectedSampleTypes.size > 0) {
            metadata.selected = true;
        }
        if (!internal) {
            this.updateCoveredRelatedProducts(productWithMetadata);
        }
    }
    areSamplesInSelectedProducts(product, selectedProducts) {
        if (product.product.relatedProducts.length === 0 || selectedProducts?.length === 0) {
            return false;
        }
        let samplesGuids = product.product.relatedProducts.flatMap(rp => rp.relatedProductGuids);
        selectedProducts ||= this.getSelected();
        return samplesGuids.every(g => selectedProducts.some(p => p.metadata.selectedSampleTypes.size > 0 &&
            p.product.relatedProducts.some(rp => rp.relatedProductGuids.includes(g))));
    }
    updateCoveredRelatedProducts(affectedProduct) {
        let selectedProducts = this.getSelected();
        let areSamplesCovered;
        let relevantProducts = affectedProduct?.metadata.relatedProducts?.flatMap(rp => rp.metadata.parentProducts || [])
            || this.internalProducts;
        for (let product of relevantProducts) {
            if (!product.metadata.hasSamples) {
                continue;
            }
            areSamplesCovered = this.areSamplesInSelectedProducts(product, selectedProducts.filter(sp => sp !== product && !sp.metadata.areSamplesCovered));
            if (areSamplesCovered !== product.metadata.areSamplesCovered) {
                product.metadata.areSamplesCovered = areSamplesCovered;
                product.metadata.selectedSampleTypes = new Set();
                product.metadata.timestamp = new Date();
            }
        }
        this.refreshDriverSelectionLock();
    }
    isOtherDriverSelected(product) {
        return this.internalProducts.some(p => p !== product && p.metadata.isSGDriver && p.metadata.selected);
    }
    refreshDriverSelectionLock() {
        let aDriverSelected = this.internalProducts.some(p => p.metadata.isSGDriver && p.metadata.selected);
        for (let product of this.internalProducts) {
            if (!product.metadata.isSGDriver) {
                continue;
            }
            let locked = aDriverSelected && !product.metadata.selected;
            if (locked !== product.metadata.driverSelectionLocked) {
                product.metadata.driverSelectionLocked = locked;
                product.metadata.timestamp = new Date();
            }
        }
    }
    getSortMethod(filter) {
        let result;
        switch (filter.sorting.sortType) {
            case types_1.eProductsViewSortType.status:
                if (filter.sorting.direction === types_3.eSortDirection.asc) {
                    result = (a, b) => a.metadata.isInstalled === b.metadata.isInstalled ? 0 : (a.metadata.isInstalled ? -1 : 1);
                }
                else {
                    result = (a, b) => a.metadata.isInstalled === b.metadata.isInstalled ? 0 : (a.metadata.isInstalled ? 1 : -1);
                }
                break;
            case types_1.eProductsViewSortType.warrantyEndDate:
                if (filter.sorting.direction === types_3.eSortDirection.asc) {
                    result = (a, b) => (0, utils_1.compareDates)(b.product.getLatestWarrantyDate(), a.product.getLatestWarrantyDate(), Number.MAX_SAFE_INTEGER);
                }
                else {
                    result = (a, b) => (0, utils_1.compareDates)(a.product.getLatestWarrantyDate(), b.product.getLatestWarrantyDate(), 0);
                }
                break;
            case types_1.eProductsViewSortType.licenseLocation:
                if (filter.sorting.direction === types_3.eSortDirection.asc) {
                    result = (a, b) => BrowsableProductCollection.compareLicenseMetadata(a.metadata.promotedLicense, b.metadata.promotedLicense);
                }
                else {
                    result = (a, b) => BrowsableProductCollection.compareLicenseMetadata(b.metadata.promotedLicense, a.metadata.promotedLicense);
                }
                break;
            case types_1.eProductsViewSortType.softwareStatus:
                if (filter.sorting.direction === types_3.eSortDirection.asc) {
                    result = (a, b) => Number(b.metadata.isInstalled) - Number(a.metadata.isInstalled);
                }
                else {
                    result = (a, b) => Number(a.metadata.isInstalled) - Number(b.metadata.isInstalled);
                }
                break;
            case types_1.eProductsViewSortType.licenseStatus:
                if (filter.sorting.direction === types_3.eSortDirection.asc) {
                    result = (a, b) => Number(b.metadata.activated) - Number(a.metadata.activated);
                }
                else {
                    result = (a, b) => Number(a.metadata.activated) - Number(b.metadata.activated);
                }
                break;
            case types_1.eProductsViewSortType.name:
            default:
                result = (a, b) => {
                    if (a.metadata.name === b.metadata.name) {
                        return b.metadata.majorVersion - a.metadata.majorVersion;
                    }
                    else {
                        return filter.sorting.direction === types_3.eSortDirection.asc ? a.metadata.name.localeCompare(b.metadata.name) : b.metadata.name.localeCompare(a.metadata.name);
                    }
                };
        }
        return result;
    }
    static compareLicenseMetadata(a, b) {
        if (!a) {
            return !b ? 0 : 1;
        }
        else if (!b) {
            return !a ? 0 : -1;
        }
        else {
            return a.deviceNickname.localeCompare(b.deviceNickname);
        }
    }
    getProductMetaData(product, selectedProductKeys, selectedLicenses, selectedSampleLibraries, connectedDrives, installedGuids, fakeBundleUpdates, newContentKeys, isOfflineInstaller) {
        let key = `${product.name}_${product.majorVersion}`;
        let installed = product.isInstalled;
        let installable = product.canBeInstalled && (isOfflineInstaller || centralSettings_1.centralSettings.onlineProducts.some(r => r.repositoryKey === product.repositoryKey));
        let myLicensesCount = 0;
        let expectedMajorVersion = product.majorVersion;
        let activated = devicesService_1.devicesService.physicalDevices && this.isProductActivatedOnDevice(product, connectedDrives, expectedMajorVersion);
        let productCanBeActivated = false;
        let hasSamples = product.relatedProducts.length > 0;
        let installedSamples = (0, common_5.areAllSamplesInstalled)(product, installedGuids);
        let preventSpecialProductInstallation = product.availability !== types_2.eAvailability.internal &&
            (0, utils_2.preventSpecialProductsInstallation)(product.isVmRequired, product.isAioRequired, product.isAioAllowed, product.isVenueAllowed);
        let hasUpdate = ((0, common_5.doesProductHasBinaryUpdate)(product) || fakeBundleUpdates.has(product.serverVersion.versionID || -1)) &&
            (!preventSpecialProductInstallation || product.productSource === types_2.eProductSource.psLocal);
        let licensesMetadata = [];
        let childLicensesMetadata = [];
        let promotedLicense = undefined;
        let hasLegacyLicense = false;
        if (session_1.session.currentlyLoggedIn) {
            for (let license of product.licenses) {
                if (license.userGuid !== session_1.session.currentUserGuid) {
                    continue;
                }
                if (license.licensedVersion.major < expectedMajorVersion) {
                    hasLegacyLicense = true;
                    continue;
                }
                if (license.versionID === 0) {
                    logger_1.logger.warn(`${this.constructor.name}::getProductMetaData product`, product.name, product.repositoryKey, "has a license without versionID", license.id, "this license will be ignored for installation");
                    continue;
                }
                let licenseActivatedOnThisMachine = connectedDrives.has(license.deviceID);
                let licenseActivatedOnOtherMachine = license.deviceID !== common_3.CLOUD_DEVICE.id && !licenseActivatedOnThisMachine;
                let licenseCanBeActivated = license.canBeActivated && !license.nonManageable && !licenseActivatedOnOtherMachine;
                let isFixed = license.isFixed;
                let isRecoverable = license.isRecoverable;
                if (isFixed) {
                    licenseCanBeActivated &&= license.deviceID === common_3.CLOUD_DEVICE.id;
                    isRecoverable = false;
                }
                productCanBeActivated = productCanBeActivated || licenseCanBeActivated;
                let licenseMetadata = {
                    product: product,
                    id: license.id,
                    serialNumber: license.serialNumber,
                    licenseType: (0, common_4.getLicenseTypeAsString)(license),
                    deviceID: license.deviceID,
                    deviceType: license.deviceType,
                    deviceNickname: devicesService_1.devicesService.getDeviceNickname({ id: license.deviceID, name: "" }),
                    myLicense: true,
                    isRecoverable: isRecoverable,
                    versionID: license.versionID,
                    existOnDisk: license.existOnDisk,
                    isFixed: license.isFixed,
                    expiration: license.expiration,
                    autoRenews: license.autoRenews,
                    renewDate: license.renewDate,
                    clientProductID: license.clientProductID,
                    warrantyEndDate: license.warrantyEndDate,
                    updateEligibility: license.updateEligibility,
                    expirationDateString: (0, common_4.licenseExpirationDateToLabel)(license.renewDate ?? license.expiration, license.autoRenews),
                    expirationDays: license.expirationDays,
                    canBeActivated: licenseCanBeActivated,
                    nonManageable: license.nonManageable,
                    activatedOnThisMachine: licenseActivatedOnThisMachine,
                    activatedOnOtherMachine: licenseActivatedOnOtherMachine,
                    isBundle: product.isBundle,
                    isSbs: license.isSbs,
                    version: license.licensedVersion,
                    parentSerialNumber: license.parentSerial,
                    isSBSPaymentIssue: license.isSBSPaymentIssue,
                    cmsOrderID: license.cmsOrderID,
                    selected: selectedLicenses.has(license.id) && license.deviceID === common_3.CLOUD_DEVICE.id,
                    filterHit: false
                };
                if (!licenseMetadata.parentSerialNumber) {
                    licensesMetadata.push(licenseMetadata);
                }
                else {
                    childLicensesMetadata.push(licenseMetadata);
                }
                promotedLicense = BrowsableProductCollection.getPreferredPromotedLicense(licenseMetadata, promotedLicense);
                ++myLicensesCount;
            }
        }
        (0, common_5.injectChildLicensesToSortedCollection)(licensesMetadata.sort((l1, l2) => l1.licenseType.localeCompare(l2.licenseType)), childLicensesMetadata);
        let installPercentage = 0;
        if (!product.isInstalled && product.isBundle && product.serverVersion.versionID) {
            let products = this.internalProducts.map(p => p.product);
            installPercentage = (0, common_5.getInstalledPercentageForBundle)(product.serverVersion.versionID, product.repositoryKey, product.getGuids(), installedGuids, products, product.sbsTierType !== types_6.eSubscriptionTier.none, []);
            if (installPercentage >= 75.0 && product.sbsTierType !== types_6.eSubscriptionTier.none) {
                installPercentage = 100.0;
            }
            if (product.isSGApplication && installPercentage < 100) {
                installPercentage = 0;
            }
        }
        let isInstalled = (installed || installPercentage >= 100) && !preventSpecialProductInstallation;
        return {
            key: key,
            name: product.name,
            majorVersion: product.majorVersion,
            repositoryKey: product.repositoryKey,
            selected: selectedProductKeys.has(key),
            selectedSampleTypes: selectedSampleLibraries.get(key) ?? new Set(),
            imageFileName: product.imageFileName,
            filterHit: false,
            existOnThisMachine: installed || activated,
            isInstalled: isInstalled,
            canBeUninstalled: (installed || installPercentage > 0) && !preventSpecialProductInstallation,
            installable: installable,
            licensedForMe: myLicensesCount > 0,
            myLicensesCount: myLicensesCount,
            activated: activated,
            canBeActivated: productCanBeActivated,
            hasSamples: hasSamples,
            areSamplesInstalled: installedSamples,
            areSamplesCovered: false,
            driverSelectionLocked: false,
            hasBinaryUpdate: hasUpdate,
            hasNewContent: newContentKeys.has(key) && !isInstalled,
            isLicensed: product.isLicensed,
            isBundle: product.isBundle,
            availability: product.availability,
            isApplication: product.isApplication,
            isSGApplication: product.isSGApplication,
            isSGDriver: product.isSGDriver,
            sbsTierType: product.sbsTierType,
            hasLegacyLicense: hasLegacyLicense,
            promotedLicense: promotedLicense,
            serverVersionID: product.serverVersion.versionID || 0,
            tags: [product.name
            ].join(" ").toLocaleLowerCase(),
            additionalAvailableVersions: new Set([...product.serverVersion.additionalAvailableVersions]),
            licensesMetadata: licensesMetadata,
            timestamp: new Date(),
            actionRequired: installed !== activated
        };
    }
    static getPreferredPromotedLicense(licenseToCheck, promotedLicense) {
        if (!promotedLicense ||
            licenseToCheck.selected ||
            (licenseToCheck.activatedOnThisMachine && (!promotedLicense?.activatedOnThisMachine || licenseToCheck.deviceType === types_4.eDeviceType.computer))) {
            return licenseToCheck;
        }
        return promotedLicense;
    }
    getRequiredSpace() {
        let productsSize = 0;
        let samplesSize = 0;
        let hasSBSelected = false;
        let sbsTierType;
        for (let p of this.internalProducts) {
            if (p.metadata.selected) {
                productsSize += 0.2;
                if (p.metadata.selectedSampleTypes.size > 0) {
                    for (let rp of p.product.relatedProducts) {
                        if ((0, common_1.isRelatedProductSelectedByTypes)(rp, p.metadata.selectedSampleTypes, p.product.relatedProducts)) {
                            samplesSize += rp.installInfo.size;
                        }
                    }
                }
                sbsTierType = p.product.sbsTierType ?? types_6.eSubscriptionTier.none;
                hasSBSelected ||= (sbsTierType !== types_6.eSubscriptionTier.none && !p.product.isApplication);
            }
        }
        productsSize = productsSize > 0 ? common_5.MIN_INSTALL_SIZE_FOR_PLUGINS : 0;
        if (hasSBSelected) {
            productsSize = common_5.MIN_INSTALL_SIZE_FOR_CREATIVE_ACCESS;
        }
        return { products: productsSize, samples: samplesSize, total: samplesSize + productsSize };
    }
    isEmpty() {
        return this.internalProducts.length === 0;
    }
    static getMaxActivatedVersion(licensesMetadata) {
        let result = null;
        for (let l of licensesMetadata) {
            if (!l.activatedOnThisMachine || !l.version) {
                continue;
            }
            if (!result || ((0, common_2.compareVersions)(result, l.version) < 0)) {
                result = l.version;
            }
        }
        return result;
    }
    isProductActivatedOnDevice(product, connectedDrives, expectedMajorVersion) {
        return product.licenses.some(license => !license.isExpired && license.licensedVersion.major >= expectedMajorVersion &&
            connectedDrives.has(license.deviceID));
    }
    getRepositoryFilter(group) {
        let showSoundGridApplications = false;
        let plugins = new Set();
        let showPluginSubscriptions = false;
        let showApplicationSubscriptions = false;
        let showUpdates = false;
        for (let p of this.internalProducts) {
            if (p.metadata.hasBinaryUpdate && group !== types_1.eProductsGroupType.uninstall) {
                showUpdates = true;
            }
            if ((group === types_1.eProductsGroupType.myProducts && !p.metadata.licensedForMe) || (group === types_1.eProductsGroupType.allProducts && !p.metadata.installable)) {
                continue;
            }
            if (p.metadata.isApplication) {
                if (p.metadata.isSGApplication && group !== types_1.eProductsGroupType.uninstall) {
                    showSoundGridApplications = true;
                }
                if (p.metadata.sbsTierType) {
                    showApplicationSubscriptions = true;
                }
            }
            else if (p.metadata.sbsTierType) {
                showPluginSubscriptions = true;
            }
            else if (p.product.availability == types_2.eAvailability.external) {
                plugins.add(p.metadata.repositoryKey);
            }
        }
        return {
            showSoundGridApplications,
            showPluginSubscriptions,
            showApplicationSubscriptions,
            showPlugins: [...plugins.keys()],
            showUpdates,
            showMainLicenses: false,
            showSecondLicenses: false
        };
    }
    filterSelectionByRepository(repositoryFilter) {
        let timestamp = new Date();
        let selectedProducts = this.getSelected();
        for (let bp of this.internalProducts) {
            if (bp.metadata.selected && !this.isApplicationOrMajorVersionHit(bp, repositoryFilter)) {
                this.unselectProduct(bp, timestamp, selectedProducts);
            }
        }
        this.updateCoveredRelatedProducts();
    }
    unselectProduct(bp, timestamp, selectedProducts) {
        bp.metadata.selected = false;
        bp.metadata.timestamp = timestamp;
        BrowsableProductCollection.toggleLicenses(bp);
        this.toggleDefaults(bp, selectedProducts);
    }
    updateProductMetadata() {
        for (let product of this.internalProducts) {
            let productId = product.product.keys.productID;
            if (this.internalProducts.some(p => p.product.isSampleLibrary)) {
                product.metadata.parentProducts = relatedProductsStore_1.relatedProductStore.getParentProductIds(productId || -1)
                    .flatMap(id => this.internalProducts.filter(p => p.product.keys.productID === id));
                product.metadata.relatedProducts = product.product.relatedProducts.map(rp => this.internalProducts.find(p => p.product.keys.productID === rp.relatedProductID));
            }
            let productVersions = this.internalProducts.filter(p => p.metadata.name === product.metadata.name);
            let activatedMajorVersions = productVersions.filter(p => p.metadata.activated).map(p => p.metadata.majorVersion).sort();
            let installedMajorVersions = productVersions.filter(p => p.metadata.isInstalled).map(p => p.metadata.majorVersion).sort();
            let activatedMajorVersion = activatedMajorVersions.some(v => v >= product.metadata.majorVersion)
                ? activatedMajorVersions.reverse().find(v => v >= product.metadata.majorVersion)
                : activatedMajorVersions.at(-1);
            let installedMajorVersion = installedMajorVersions.some(v => v <= product.metadata.majorVersion)
                ? installedMajorVersions.reverse().find(v => v <= product.metadata.majorVersion)
                : installedMajorVersions.at(-1);
            if (product.metadata.isInstalled && activatedMajorVersion && activatedMajorVersion !== product.metadata.majorVersion) {
                product.metadata.relatedActivatedVersion = activatedMajorVersion;
                product.metadata.unlockedByRelatedVersion = activatedMajorVersion > product.metadata.majorVersion;
            }
            if (product.metadata.activated && installedMajorVersion && installedMajorVersion !== product.metadata.majorVersion) {
                product.metadata.relatedInstalledVersion = installedMajorVersion;
                product.metadata.unlocksRelatedVersion = installedMajorVersion < product.metadata.majorVersion;
            }
        }
    }
}
exports.BrowsableProductCollection = BrowsableProductCollection;
