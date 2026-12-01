"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Product = void 0;
const types_1 = require("./types");
const common_1 = require("../services/version/common");
const common_2 = require("../session/common");
const types_2 = require("../services/configuration/central/types");
const types_3 = require("../services/configuration/user/types");
const common_3 = require("./common");
const common_4 = require("./common");
class Product {
    constructor(name, majorVersion) {
        this.imageFileName = NO_IMAGE_LOGO_FILE_NAME;
        this.storePage = "";
        this.majorVersion = majorVersion;
        this.repositoryKey = majorVersion;
        this.internalName = name;
        this.aliases = [];
        this.licenses = [];
        this.installations = [];
        this.installationSources = [];
        this.serverVersion = { additionalAvailableVersions: new Set() };
        this.availability = types_1.eAvailability.internal;
        this.isLegacy = false;
        this.isBundle = false;
        this.isHidden = false;
        this.isPromoted = false;
        this.isApplication = false;
        this.isSGApplication = false;
        this.isSGDriver = false;
        this.productSource = types_1.eProductSource.psUnknown;
        this.isInfra = false;
        this.sbsTierType = types_2.eSubscriptionTier.none;
        this.isSampleLibrary = false;
        this.guids = new Set();
        this.relatedProducts = [];
        this.installInfo = { shortName: "", size: 0, type: types_3.eSampleLibraryOptions.none, parentProductID: 0 };
        this.keys = {};
        this.isRosettaRequired = false;
        this.isVmRequired = false;
        this.isAioRequired = false;
        this.isAioAllowed = false;
        this.isVenueAllowed = false;
        this.isLicenseOnly = false;
    }
    get name() {
        return this.aliases.length ? this.aliases[0] : this.internalName;
    }
    get isInstalled() {
        return this.installations.some(installInfo => installInfo.installedVersion.major > 0);
    }
    get isLicensed() {
        return this.licenses.some(license => !license.isExpired);
    }
    get hasImageFileName() {
        return this.imageFileName !== NO_IMAGE_LOGO_FILE_NAME;
    }
    isLicensedForUser(userGuid) {
        return this.licenses.some(license => license.userGuid === userGuid);
    }
    canBeActivated() {
        return this.licenses.some(license => license.canBeActivated && license.deviceID === common_2.CLOUD_DEVICE.id);
    }
    get canBeInstalled() {
        return this.installationSources.length > 0;
    }
    getGuids() {
        return [...this.guids];
    }
    addGuids(guids, caseSensitive) {
        for (let guid of guids) {
            if (guid !== common_3.ARTIST_GUID) {
                this.guids.add(caseSensitive ? guid : guid.toLowerCase());
            }
        }
    }
    hasGuid(guid) {
        return this.guids.has(guid.toLowerCase());
    }
    getLatestWarrantyDate() {
        return (0, common_4.getLatestWarrantyDate)(this.licenses);
    }
    merge(source) {
        let self = this;
        self.internalName ||= source.name;
        self.imageFileName = self.hasImageFileName ? self.imageFileName : source.imageFileName;
        self.serverVersion.licenseVersion ||= source.serverVersion.licenseVersion;
        self.serverVersion.binaryVersion ||= source.serverVersion.binaryVersion;
        self.serverVersion.versionID ||= source.serverVersion.versionID;
        self.serverVersion.additionalAvailableVersions = new Set([...self.serverVersion.additionalAvailableVersions, ...source.serverVersion.additionalAvailableVersions]);
        self.keys.productID ||= source.keys.productID;
        self.keys.typeLessProductID ||= source.keys.typeLessProductID;
        self.availability = Math.max(source.availability, self.availability);
        self.isLegacy ||= source.isLegacy;
        self.isBundle ||= source.isBundle;
        self.isRosettaRequired ||= source.isRosettaRequired;
        if (source.productSource === types_1.eProductSource.psServer) {
            self.isApplication = source.isApplication;
            self.isSGApplication = source.isSGApplication;
            self.isSGDriver ||= source.isSGDriver;
            self.isHidden = source.isHidden;
            self.isVmRequired ||= !!source.isVmRequired;
            self.isAioRequired ||= !!source.isAioRequired;
            self.isAioAllowed ||= !!source.isAioAllowed;
            self.isVenueAllowed ||= !!source.isVenueAllowed;
            self.isLicenseOnly = source.isLicenseOnly;
        }
        self.sbsTierType ||= source.sbsTierType;
        self.isSampleLibrary ||= source.isSampleLibrary;
        self.isPromoted ||= source.isPromoted;
        self.storePage ||= source.storePage;
        if (self.repositoryKey === self.majorVersion && source.repositoryKey) {
            self.repositoryKey = source.repositoryKey;
        }
        self.addGuids(source.getGuids(), true);
        self.updateInstallInfo(source.installInfo);
        for (let rp of source.relatedProducts) {
            if (self.relatedProducts.some(srp => srp.relatedVersionID === rp.relatedVersionID)) {
                continue;
            }
            self.relatedProducts.push(rp);
        }
        for (let alias of source.aliases) {
            let trimmed = alias.trim();
            if (self.aliases.includes(trimmed)) {
                continue;
            }
            self.aliases.push(trimmed);
        }
        self.relatedProducts.sort((a, b) => b.relatedProductName.localeCompare(a.relatedProductName));
        for (let installInfo of source.installations) {
            let knownInstallation = self.installations?.[0];
            if (knownInstallation) {
                if ((0, common_1.compareVersions)(knownInstallation.installedVersion, installInfo.installedVersion) < 0) {
                    self.installations.splice(self.installations.indexOf(knownInstallation), 1);
                }
                else {
                    continue;
                }
            }
            self.installations.push(installInfo);
        }
        for (let license of source.licenses) {
            let updateIndex = self.licenses.findIndex(previousLicense => previousLicense.id === license.id
                && previousLicense.userGuid === license.userGuid
                && previousLicense.deviceID === license.deviceID);
            if (updateIndex < 0) {
                self.licenses.push(license);
            }
            else {
                self.licenses[updateIndex] = Product.mergeLicenseInfo(self.licenses[updateIndex], license);
            }
        }
        for (let installationSource of source.installationSources) {
            if (self.installationSources.some(previousInstallSource => previousInstallSource.id === installationSource.id)) {
                continue;
            }
            self.installationSources.push(installationSource);
        }
    }
    static mergeLicenseInfo(sourceLicense, targetLicense) {
        return {
            deviceID: sourceLicense.deviceID,
            deviceType: sourceLicense.deviceType,
            userGuid: sourceLicense.userGuid,
            id: sourceLicense.id || targetLicense.id,
            licensedVersion: sourceLicense.licensedVersion || targetLicense.licensedVersion,
            guid: sourceLicense.guid || targetLicense.guid,
            licenseType: sourceLicense.licenseType || targetLicense.licenseType,
            isExpired: sourceLicense.isExpired || targetLicense.isExpired,
            expiration: sourceLicense.expiration < targetLicense.expiration ? sourceLicense.expiration : targetLicense.expiration,
            expirationDays: sourceLicense.expirationDays || targetLicense.expirationDays,
            serialNumber: sourceLicense.serialNumber || targetLicense.serialNumber,
            existOnDisk: sourceLicense.existOnDisk || targetLicense.existOnDisk,
            nonManageable: sourceLicense.nonManageable || targetLicense.nonManageable,
            isFixed: sourceLicense.isFixed || targetLicense.isFixed,
            isSbs: sourceLicense.isSbs || targetLicense.isSbs,
            versionID: sourceLicense.versionID || targetLicense.versionID,
            isRecoverable: sourceLicense.isRecoverable || targetLicense.isRecoverable,
            recoverableFrom: sourceLicense.recoverableFrom || targetLicense.recoverableFrom,
            lastRecoveryDate: sourceLicense.lastRecoveryDate || targetLicense.lastRecoveryDate,
            canBeActivated: sourceLicense.canBeActivated || targetLicense.canBeActivated,
            autoRenews: sourceLicense.autoRenews || targetLicense.autoRenews,
            renewDate: sourceLicense.renewDate || targetLicense.renewDate,
            clientProductID: sourceLicense.clientProductID || targetLicense.clientProductID,
            warrantyEndDate: sourceLicense.warrantyEndDate || targetLicense.warrantyEndDate,
            updateEligibility: sourceLicense.updateEligibility || targetLicense.updateEligibility,
            updateEligibilityDesc: sourceLicense.updateEligibilityDesc || targetLicense.updateEligibilityDesc,
            isApplication: sourceLicense.isApplication || targetLicense.isApplication,
            isSGApplication: sourceLicense.isSGApplication || targetLicense.isSGApplication,
            parentSerial: sourceLicense.parentSerial || targetLicense.parentSerial,
            isSBSPaymentIssue: sourceLicense.isSBSPaymentIssue || targetLicense.isSBSPaymentIssue,
            cmsOrderID: sourceLicense.cmsOrderID || targetLicense.cmsOrderID
        };
    }
    updateInstallInfo(installInfo) {
        this.installInfo = { ...this.installInfo, ...installInfo };
    }
}
exports.Product = Product;
const NO_IMAGE_LOGO_FILE_NAME = "logo";
