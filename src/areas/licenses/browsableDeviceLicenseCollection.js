"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowsableDeviceLicenseCollection = void 0;
const types_1 = require("./types");
const devicesService_1 = require("../../services/devices/devicesService");
const common_1 = require("../../session/common");
const common_2 = require("../../services/version/common");
const common_3 = require("../products/common");
const utils_1 = require("../../services/utils");
const common_4 = require("../../products/common");
const types_2 = require("../shared/types");
const fuzzySearch_1 = require("../shared/fuzzySearch");
class BrowsableDeviceLicenseCollection {
    constructor(deviceID) {
        this.licenses = [];
        this.deviceID = deviceID;
    }
    get count() {
        return this.licenses.length;
    }
    update(licenses) {
        this.licenses = licenses;
    }
    hasSelected() {
        return this.licenses.some(l => l.selected);
    }
    areFixedLicensesSelected() {
        return this.licenses.some(l => l.selected && l.isFixed);
    }
    getLicenses() {
        return this.licenses;
    }
    selectLicenses(licenseIds, toggle) {
        let licenses = this.licenses.filter(l => licenseIds.includes(l.id));
        if (licenses) {
            if (toggle) {
                licenses.forEach(l => this.toggleLicense(l));
            }
            else {
                licenses.forEach(l => this.selectLicense(l, true));
            }
        }
    }
    applyFilter(filter) {
        let versionOrApplicationFilter = filter.versionOrApplication[filter.group];
        let mainSecondFilter = versionOrApplicationFilter.showMainLicenses !== versionOrApplicationFilter.showSecondLicenses;
        let tempLicenses = [];
        let tempChildLicenses = [];
        let containedSerials = new Set(this.licenses.map(l => l.serialNumber));
        let deviceConnected = this.deviceIsConnected();
        for (let license of this.licenses) {
            let filterHit = true;
            if (license.deviceID === common_1.CLOUD_DEVICE.id) {
                filterHit = filter.group === types_1.eDeviceGroupTypes.cloud;
            }
            else if (deviceConnected) {
                filterHit = filter.group === types_1.eDeviceGroupTypes.connected;
            }
            else {
                filterHit = filter.group === types_1.eDeviceGroupTypes.disconnected;
            }
            if (filterHit && !license.selected) {
                if (mainSecondFilter &&
                    (versionOrApplicationFilter.showMainLicenses && license.parentSerialNumber ||
                        versionOrApplicationFilter.showSecondLicenses && !license.parentSerialNumber)) {
                    filterHit = false;
                }
                else if (versionOrApplicationFilter.showPlugins.length > 0
                    || versionOrApplicationFilter.showSoundGridApplications
                    || versionOrApplicationFilter.showPluginSubscriptions
                    || versionOrApplicationFilter.showApplicationSubscriptions) {
                    let isApplicationOrMajorVersionHit = false;
                    if (license.product.isApplication &&
                        (versionOrApplicationFilter.showSoundGridApplications && license.product.isSGApplication)) {
                        isApplicationOrMajorVersionHit = true;
                    }
                    if (license.product.sbsTierType &&
                        ((!license.product.isApplication && versionOrApplicationFilter.showPluginSubscriptions) ||
                            (license.product.isApplication && versionOrApplicationFilter.showApplicationSubscriptions))) {
                        isApplicationOrMajorVersionHit = true;
                    }
                    if (!license.product.isApplication && !license.product.sbsTierType && versionOrApplicationFilter.showPlugins.includes(license.version.major)) {
                        isApplicationOrMajorVersionHit = true;
                    }
                    filterHit = isApplicationOrMajorVersionHit;
                }
            }
            if (filter.freeText && filterHit && !license.selected) {
                filterHit = fuzzySearch_1.fuzzySearch.scoreItem(license);
            }
            license.filterHit = filterHit;
            if (license.parentSerialNumber && containedSerials.has(license.parentSerialNumber)) {
                tempChildLicenses.push(license);
            }
            else {
                tempLicenses.push(license);
            }
        }
        let factor = (filter.sorting.direction === types_2.eSortDirection.desc) ? -1 : 1;
        let noDateTs = (filter.sorting.direction === types_2.eSortDirection.desc) ? 0 : Number.MAX_SAFE_INTEGER;
        let columnSort = (filter.sorting.sortType === types_1.eDeviceViewSortType.licenseWarranty)
            ? (a, b) => BrowsableDeviceLicenseCollection.licenseWarrantySortMethod(a, b, noDateTs) * factor
            : BrowsableDeviceLicenseCollection.licenseSortMethod;
        let sortMethod = (filter.freeText && filter.sorting.sortType === types_1.eDeviceViewSortType.name)
            ? fuzzySearch_1.FuzzySearch.getSortMethod(columnSort)
            : columnSort;
        tempLicenses.sort(sortMethod);
        (0, common_3.injectChildLicensesToSortedCollection)(tempLicenses, tempChildLicenses);
        this.licenses.splice(0, this.licenses.length, ...tempLicenses);
    }
    getSelected() {
        return this.licenses.filter(l => l.selected) || [];
    }
    getActivatedLicensesOnThisMachine() {
        return this.licenses.filter(l => l.activatedOnThisMachine) || [];
    }
    toggleLicense(license) {
        let internalLicense = this.licenses.find(l => l.id === license.id);
        if (!internalLicense) {
            return;
        }
        internalLicense.selected = !internalLicense.selected;
    }
    selectLicense(license, value) {
        let internalLicense = this.licenses.find(l => l.id === license.id);
        if (!internalLicense) {
            return;
        }
        internalLicense.selected = value;
    }
    selectAllWithCurrentFilter() {
        let isActivation = this.deviceIsCloudOrConnected();
        for (let license of this.licenses) {
            if (license.myLicense && license.filterHit && !license.selected &&
                ((isActivation && license.canBeMoved) || (!isActivation && license.isRecoverable))) {
                license.selected = true;
            }
        }
    }
    unselectAllWithCurrentFilter() {
        for (let license of this.licenses) {
            if (license.filterHit && license.selected) {
                license.selected = false;
            }
        }
    }
    hasUnselectedWithCurrentFilter() {
        let isActivation = this.deviceIsCloudOrConnected();
        return this.licenses.some(l => l.filterHit && l.myLicense && !l.selected &&
            (isActivation ? l.canBeMoved : l.isRecoverable));
    }
    hasSelectableLicense() {
        let isActivation = this.deviceIsCloudOrConnected();
        return this.licenses.some(l => l.filterHit && l.myLicense && (isActivation ? l.canBeMoved : l.isRecoverable));
    }
    isEmptyWithCurrentFilter() {
        return !this.licenses.some(l => l.filterHit);
    }
    deviceIsCloudOrConnected() {
        return this.deviceID === common_1.CLOUD_DEVICE.id || devicesService_1.devicesService.isDeviceConnected(this.deviceID);
    }
    deviceIsConnected() {
        return this.deviceID !== common_1.CLOUD_DEVICE.id && devicesService_1.devicesService.isDeviceConnected(this.deviceID);
    }
    static licenseSortMethod(a, b) {
        let result = BrowsableDeviceLicenseCollection.licenseSortMethodCommon(a, b);
        if (!result) {
            result = (0, utils_1.compareDates)(b.warrantyEndDate, a.warrantyEndDate);
        }
        return result;
    }
    static licenseWarrantySortMethod(a, b, noDateTs) {
        let result = (0, utils_1.compareDates)(b.warrantyEndDate, a.warrantyEndDate, noDateTs);
        if (!result) {
            result = BrowsableDeviceLicenseCollection.licenseSortMethodCommon(a, b);
        }
        return result;
    }
    static licenseSortMethodCommon(a, b) {
        let result = Number(b.myLicense) - Number(a.myLicense);
        if (!result) {
            result = a.product.name.localeCompare(b.product.name);
        }
        if (!result) {
            result = (0, common_2.compareVersions)(b.version, a.version);
        }
        if (!result) {
            result = a.licenseType.localeCompare(b.licenseType);
        }
        return result;
    }
    getLatestWarrantyDate() {
        return (0, common_4.getLatestWarrantyDate)(this.licenses);
    }
}
exports.BrowsableDeviceLicenseCollection = BrowsableDeviceLicenseCollection;
