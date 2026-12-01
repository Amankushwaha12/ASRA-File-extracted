"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BrowsableDeviceCollection = void 0;
const types_1 = require("./types");
const session_1 = require("../../session/session");
const common_1 = require("../../session/common");
const types_2 = require("../shared/types");
const devicesService_1 = require("../../services/devices/devicesService");
const types_3 = require("../../services/devices/types");
const browsableDeviceLicenseCollection_1 = require("./browsableDeviceLicenseCollection");
const utils_1 = require("../../services/utils");
const common_2 = require("../shared/common");
const fuzzySearch_1 = require("../shared/fuzzySearch");
class BrowsableDeviceCollection {
    constructor() {
        this.internalDevices = new Map();
    }
    update(products) {
        let visitedDevices = new Map();
        let physicalDevices = new Map();
        let deviceLicenses = new Map;
        for (let connectedDevice of devicesService_1.devicesService.physicalDevices) {
            physicalDevices.set(connectedDevice.id, connectedDevice);
        }
        physicalDevices.set(common_1.CLOUD_DEVICE.id, common_1.CLOUD_DEVICE);
        for (let product of products) {
            for (let license of product.licenses) {
                let deviceID = license.deviceID;
                if (!visitedDevices.has(deviceID)) {
                    let deviceWrapper = this.internalDevices.get(deviceID) || new SimpleDeviceWrapper(deviceID, license.deviceType, new browsableDeviceLicenseCollection_1.BrowsableDeviceLicenseCollection(deviceID), false, types_3.eDeviceStatus.normal);
                    deviceWrapper.connected = false;
                    visitedDevices.set(deviceID, deviceWrapper);
                    deviceLicenses.set(deviceID, []);
                }
                deviceLicenses.get(deviceID).push(this.createDeviceLicense(product, license, new Set([...visitedDevices.get(deviceID).licenses.getSelected().map(l => l.id)]), deviceID));
            }
        }
        for (let deviceWrapper of visitedDevices.values()) {
            deviceWrapper.licenses.update(deviceLicenses.get(deviceWrapper.id));
        }
        for (let connectedDevice of physicalDevices.values()) {
            let connectedDeviceID = connectedDevice.id;
            if (visitedDevices.has(connectedDeviceID)) {
                let device = visitedDevices.get(connectedDeviceID);
                device.connected = true;
                device.status = (connectedDeviceID === common_1.CLOUD_DEVICE.id) ? types_3.eDeviceStatus.normal : connectedDevice.status;
                continue;
            }
            visitedDevices.set(connectedDeviceID, new SimpleDeviceWrapper(connectedDeviceID, connectedDevice.type, new browsableDeviceLicenseCollection_1.BrowsableDeviceLicenseCollection(connectedDeviceID), true, connectedDevice.status));
        }
        this.internalDevices = visitedDevices;
    }
    deviceIsCloudOrConnected(deviceID) {
        return deviceID === common_1.CLOUD_DEVICE.id || devicesService_1.devicesService.isDeviceConnected(deviceID);
    }
    deviceIsConnected(deviceID) {
        return deviceID !== common_1.CLOUD_DEVICE.id && devicesService_1.devicesService.isDeviceConnected(deviceID);
    }
    createDeviceLicense(product, license, selectedLicenses, deviceID) {
        let currentlyLoggedIn = session_1.session.currentlyLoggedIn;
        let currentUserGuid = session_1.session.currentUserGuid;
        let deviceIsCloudOrConnected = this.deviceIsCloudOrConnected(deviceID);
        let deviceIsConnected = this.deviceIsConnected(deviceID);
        let myLicense = currentlyLoggedIn && (currentUserGuid === license.userGuid);
        let recoverable = myLicense && license.isRecoverable;
        let canBeMoved = myLicense && (deviceIsCloudOrConnected || license.canBeActivated);
        let isFixed = myLicense && license.isFixed;
        if (isFixed) {
            canBeMoved &&= license.deviceID === common_1.CLOUD_DEVICE.id;
            recoverable = false;
        }
        const searchTags = fuzzySearch_1.FuzzySearch.normalizeForSimilarity(product.name);
        const searchMetadata = {
            tags: searchTags.toLowerCase(),
            tagWords: fuzzySearch_1.FuzzySearch.splitIntoWords(searchTags),
            name: fuzzySearch_1.FuzzySearch.normalizeForSimilarity(product.name.toLowerCase()),
            nameWords: fuzzySearch_1.FuzzySearch.splitIntoWords(product.name, true),
            score: 1
        };
        return {
            id: license.id,
            versionID: license.versionID,
            deviceID: license.deviceID,
            product: product,
            version: license.licensedVersion,
            serialNumber: license.serialNumber,
            selected: selectedLicenses.has(license.id) && currentlyLoggedIn,
            filterHit: true,
            searchMetadata,
            myLicense: myLicense,
            canBeMoved: canBeMoved,
            isRecoverable: recoverable,
            isFixed: isFixed,
            isSbs: license.isSbs,
            expiration: license.expiration,
            expirationDays: license.expirationDays,
            autoRenews: license.autoRenews,
            renewDate: license.renewDate,
            expirationDateString: (0, common_2.licenseExpirationDateToLabel)(license.renewDate ?? license.expiration, license.autoRenews),
            lastRecoveryDate: license.lastRecoveryDate,
            recoverableFrom: license.recoverableFrom,
            licenseType: (0, common_2.getLicenseTypeAsString)(license),
            parentSerialNumber: license.parentSerial,
            activatedOnOtherMachine: !deviceIsCloudOrConnected,
            activatedOnThisMachine: deviceIsConnected,
            clientName: license.clientName,
            clientProductID: license.clientProductID,
            warrantyEndDate: license.warrantyEndDate,
            updateEligibility: license.updateEligibility,
            isSBSPaymentIssue: license.isSBSPaymentIssue,
            cmsOrderID: license.cmsOrderID
        };
    }
    getDevices(filter) {
        let processedFilter = { ...filter, freeText: (filter.freeText || "").toLocaleLowerCase() };
        let result = [...this.internalDevices.values()].map(device => {
            device.licenses.applyFilter(processedFilter);
            return device;
        });
        result.sort(BrowsableDeviceCollection.getDeviceSortMethod(filter.sorting.sortType, filter.sorting.direction));
        return result;
    }
    static getDeviceSortMethod(sortType, direction) {
        let factor = direction === types_2.eSortDirection.desc ? 1 : -1;
        let noDateTs = direction === types_2.eSortDirection.desc ? 0 : Number.MAX_SAFE_INTEGER;
        return (a, b) => {
            if (a.id === common_1.CLOUD_DEVICE.id) {
                return -1;
            }
            else if (b.id === common_1.CLOUD_DEVICE.id) {
                return 1;
            }
            let res = Number(b.connected) - Number(a.connected);
            if (res) {
                return res;
            }
            switch (sortType) {
                case types_1.eDeviceViewSortType.name:
                    return devicesService_1.devicesService.getDeviceNickname(a)
                        .localeCompare(devicesService_1.devicesService.getDeviceNickname(b)) * factor;
                case types_1.eDeviceViewSortType.licenseCount:
                    return (a.licenses.count - b.licenses.count) * factor;
                case types_1.eDeviceViewSortType.licenseWarranty:
                    return (0, utils_1.compareDates)(a.licenses.getLatestWarrantyDate(), b.licenses.getLatestWarrantyDate(), noDateTs) * factor;
                case types_1.eDeviceViewSortType.status:
                default:
                    return (Number(a.connected) - Number(b.connected)) * factor;
            }
        };
    }
    getSelected() {
        return [...this.internalDevices.values()].flatMap(device => device.licenses.getSelected());
    }
    getLicensesForAction() {
        let result = [];
        let selectedLicenses = new Set(this.getSelected().filter(l => l.selected).map(l => l.id));
        let products = session_1.session.getProductCollection();
        for (let p of products) {
            for (let l of p.licenses) {
                if (selectedLicenses.has(l.id)) {
                    result.push({ licenseInfo: l, product: p });
                }
            }
        }
        return result;
    }
    getAllLicenses() {
        return [...this.internalDevices.values()].flatMap(device => device.licenses.getLicenses());
    }
    toggleLicenseSelection(license) {
        let internalDevice = this.internalDevices.get(license.deviceID);
        if (!internalDevice) {
            return;
        }
        internalDevice.licenses.toggleLicense(license);
    }
    toggleAllLicenseSelection(licenses, deviceID) {
        let internalDevice = this.internalDevices.get(deviceID);
        if (!internalDevice) {
            return;
        }
        internalDevice.licenses.selectLicenses(licenses, true);
    }
    toggleDeviceSelection(device) {
        let internalDevice = this.internalDevices.get(device.id);
        if (!internalDevice) {
            return;
        }
        if (internalDevice.licenses.hasUnselectedWithCurrentFilter()) {
            internalDevice.licenses.selectAllWithCurrentFilter();
        }
        else {
            internalDevice.licenses.unselectAllWithCurrentFilter();
        }
    }
    getDevicesWithSelectedLicenses() {
        return [...this.internalDevices.values()].filter(d => d.licenses.hasSelected());
    }
    getDeviceByID(deviceID) {
        return this.internalDevices.get(deviceID);
    }
    getActivatedLicensesOnTargetDevice(targetDeviceID) {
        return (0, utils_1.arrayJoiner)([...this.internalDevices.values()]
            .filter(d => d.id === targetDeviceID)
            .map(d => d.licenses.getLicenses()));
    }
    getAll() {
        return [...this.internalDevices.values()];
    }
    hasSelected() {
        return [...this.internalDevices.values()].some(d => d.licenses.hasSelected());
    }
    areFixedLicensesSelected() {
        return [...this.internalDevices.values()].some(d => d.licenses.areFixedLicensesSelected());
    }
    getSelectedDeviceIDs() {
        return [...this.internalDevices.values()].filter(d => d.licenses.hasSelected()).map(d => d.id) || [];
    }
    unselectAll() {
        for (let device of this.internalDevices.values()) {
            device.licenses.unselectAllWithCurrentFilter();
        }
    }
    getRepositoryFilter(group) {
        let showSoundGridApplications = false;
        let showPluginSubscriptions = false;
        let showApplicationSubscriptions = false;
        let showSecondLicenses = false;
        let plugins = new Set();
        for (let device of this.internalDevices.values()) {
            for (let license of device.licenses.getLicenses()) {
                if (group === types_1.eDeviceGroupTypes.cloud && !license.myLicense) {
                    continue;
                }
                if (license.product.isApplication) {
                    if (license.product.isSGApplication) {
                        showSoundGridApplications = true;
                    }
                    if (license.product.sbsTierType) {
                        showApplicationSubscriptions = true;
                    }
                }
                else if (license.product.sbsTierType) {
                    showPluginSubscriptions = true;
                }
                else {
                    plugins.add(license.version.major);
                }
                if (license.parentSerialNumber) {
                    showSecondLicenses = true;
                }
            }
        }
        return {
            showPluginSubscriptions: showPluginSubscriptions,
            showApplicationSubscriptions: showApplicationSubscriptions,
            showSoundGridApplications,
            showPlugins: [...plugins.keys()],
            showUpdates: false,
            showMainLicenses: showSecondLicenses,
            showSecondLicenses
        };
    }
}
exports.BrowsableDeviceCollection = BrowsableDeviceCollection;
class SimpleDeviceWrapper {
    constructor(id, type, licenses, connected, status) {
        this.id = id;
        this.type = type;
        this.licenses = licenses;
        this.connected = connected;
        this.status = status;
    }
}
