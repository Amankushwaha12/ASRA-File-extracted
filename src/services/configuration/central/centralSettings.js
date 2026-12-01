"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.centralSettings = void 0;
const lodash_1 = require("lodash");
const common_1 = require("../../version/common");
const osService_1 = require("../../os/osService");
const types_1 = require("../../os/types");
const utils_1 = require("../../utils");
const PERMISSION_FIXER_VERSIONS = {
    [types_1.eOSType.mac]: 4,
    [types_1.eOSType.windows]: 3
};
class CentralSettings {
    constructor() {
        this._studioVerseVersionID = 0;
        this._svMixUnlockVersionID = 0;
        this._illugenVersionID = 0;
        this._nksMappingsVersionID = 0;
        this._lv1OwnerUserGuid = "";
        this._lv1ReleasedVersion = 0;
        this._lv1VersionID = 0;
        this._maxReleasedVersion = 0;
        this.productID = 1;
        this.appCode = "CTR";
        this.dateOnlyFormat = "yyyy/mm/dd";
        this.dateOnlyISOFormat = "yyyy-mm-dd";
        this.digitsOnlyDateFormat = "yyyymmddHHMMss";
        this.expirationDateFormat = "mmm dd, yyyy";
        this.iCalGoogleDateFormat = "yyyymmdd";
        this.unsupportedRepositories = new Set();
        this.mixedMajorVersion = 10;
        this.centralOneRepository = 9;
        this.eulaVersion = 5;
        this.requiresVersionOrganizerUpToVersion = 11;
        this.requiresRosettaUntilVersion = 12;
        this.tourVersion = 1;
        this.logFilePrefix = "Waves-Central";
        this.settingsFileName = "Waves Central.json";
        this.defaultOnlineProducts = [
            {
                repositoryKey: 11,
                [types_1.eOSType.mac]: { min: (0, common_1.extractVersionFromString)("10.12"), max: (0, common_1.extractVersionFromString)("10.15.7") },
                [types_1.eOSType.windows]: { min: (0, common_1.extractVersionFromString)("10") }
            },
            {
                repositoryKey: 12,
                [types_1.eOSType.mac]: { min: (0, common_1.extractVersionFromString)("10.13"), max: (0, common_1.extractVersionFromString)("11.6.8"), requiresMetalFramework: true },
                [types_1.eOSType.windows]: { min: (0, common_1.extractVersionFromString)("10") }
            },
            {
                repositoryKey: 13,
                [types_1.eOSType.mac]: { min: (0, common_1.extractVersionFromString)("10.14"), max: (0, common_1.extractVersionFromString)("12.7.6"), requiresMetalFramework: true },
                [types_1.eOSType.windows]: { min: (0, common_1.extractVersionFromString)("10") }
            },
            {
                repositoryKey: 14,
                [types_1.eOSType.mac]: { min: (0, common_1.extractVersionFromString)("10.15"), max: (0, common_1.extractVersionFromString)("14.9"), requiresMetalFramework: true },
                [types_1.eOSType.windows]: { min: (0, common_1.extractVersionFromString)("10"), compatibleWithVenue: true }
            },
            {
                repositoryKey: 15,
                [types_1.eOSType.mac]: { min: (0, common_1.extractVersionFromString)("12"), max: (0, common_1.extractVersionFromString)("15.9"), requiresMetalFramework: true },
                [types_1.eOSType.windows]: { min: (0, common_1.extractVersionFromString)("10"), compatibleWithVenue: true, compatibleWithAio: true }
            },
            {
                repositoryKey: 16,
                [types_1.eOSType.mac]: { min: (0, common_1.extractVersionFromString)("13"), max: (0, common_1.extractVersionFromString)("26.9"), requiresMetalFramework: true },
                [types_1.eOSType.windows]: { min: (0, common_1.extractVersionFromString)("10"), compatibleWithVenue: true, compatibleWithAio: true }
            },
            {
                repositoryKey: 17,
                [types_1.eOSType.mac]: { min: (0, common_1.extractVersionFromString)("14"), requiresMetalFramework: true },
                [types_1.eOSType.windows]: { min: (0, common_1.extractVersionFromString)("10"), compatibleWithVenue: true, compatibleWithAio: true }
            }
        ];
        this.defaultLegacyProducts = [
            {
                repositoryKey: 9,
                [types_1.eOSType.mac]: { min: (0, common_1.extractVersionFromString)("10.10.5"), max: (0, common_1.extractVersionFromString)("10.14.6") },
                [types_1.eOSType.windows]: { min: (0, common_1.extractVersionFromString)("7") }
            },
            {
                repositoryKey: 10,
                [types_1.eOSType.mac]: { min: (0, common_1.extractVersionFromString)("10.11"), max: (0, common_1.extractVersionFromString)("10.14.6"), canInstallAnyway: true },
                [types_1.eOSType.windows]: { min: (0, common_1.extractVersionFromString)("7") }
            }
        ];
        this.onlineProducts = (0, lodash_1.cloneDeep)(this.defaultOnlineProducts).sort((a, b) => a.repositoryKey - b.repositoryKey);
        this.legacyProducts = (0, lodash_1.cloneDeep)(this.defaultLegacyProducts).sort((a, b) => a.repositoryKey - b.repositoryKey);
        (0, utils_1.globalize)(this);
    }
    get permissionFixerVersion() {
        return PERMISSION_FIXER_VERSIONS[osService_1.osService.osType];
    }
    overrideRepositoryInformation(userSettings, newRepositories) {
        for (let newRepo of newRepositories) {
            if (!this.onlineProducts.some((prod) => prod.repositoryKey === newRepo.repositoryKey)) {
                this.onlineProducts.push(newRepo);
            }
        }
        for (let i = 0; i < this.onlineProducts.length; ++i) {
            let repositoryKey = this.onlineProducts[i].repositoryKey;
            if (repositoryKey in userSettings.advancedMode.repositoryOverrides) {
                this.onlineProducts[i] = { ...this.onlineProducts[i], ...userSettings.advancedMode.repositoryOverrides[repositoryKey] };
            }
        }
        this.onlineProducts.sort((a, b) => a.repositoryKey - b.repositoryKey);
        this.legacyProducts.sort((a, b) => a.repositoryKey - b.repositoryKey);
        this.refreshUnsupportedRepositories();
    }
    restoreRepositoryInformation() {
        this.onlineProducts.splice(0, this.onlineProducts.length, ...(0, lodash_1.cloneDeep)(this.defaultOnlineProducts));
        this.legacyProducts.splice(0, this.legacyProducts.length, ...(0, lodash_1.cloneDeep)(this.defaultLegacyProducts));
        this.refreshUnsupportedRepositories();
    }
    refreshUnsupportedRepositories() {
        this.unsupportedRepositories.clear();
        [...this.onlineProducts, ...this.legacyProducts]
            .filter(r => (osService_1.osService.metadata.isVenue && !r[osService_1.osService.osType].compatibleWithVenue) || (osService_1.osService.metadata.isAIO && !r[osService_1.osService.osType].compatibleWithAio))
            .forEach(r => this.unsupportedRepositories.add(r.repositoryKey));
    }
    get studioVerseVersionID() {
        return this._studioVerseVersionID;
    }
    setStudioVerseVersionID(versionID) {
        this._studioVerseVersionID = versionID;
    }
    get svMixUnlockVersionID() {
        return this._svMixUnlockVersionID;
    }
    setSVMixUnlockVersionID(versionID) {
        this._svMixUnlockVersionID = versionID;
    }
    get illugenVersionID() {
        return this._illugenVersionID;
    }
    setIllugenVersionID(versionID) {
        this._illugenVersionID = versionID;
    }
    get nksMappingsVersionID() {
        return this._nksMappingsVersionID;
    }
    setNksMappingsVersionID(versionID) {
        this._nksMappingsVersionID = versionID;
    }
    get lv1ReleasedVersion() {
        return this._lv1ReleasedVersion;
    }
    setLv1ReleasedVersion(version) {
        this._lv1ReleasedVersion = version;
    }
    get lv1VersionID() {
        return this._lv1VersionID;
    }
    setLv1VersionID(versionID) {
        this._lv1VersionID = versionID;
    }
    get lv1OwnerUserGuid() {
        return this._lv1OwnerUserGuid;
    }
    setLv1OwnerUserGuid(userGuid) {
        this._lv1OwnerUserGuid = userGuid;
    }
    get maxReleasedVersion() {
        return this._maxReleasedVersion;
    }
    setMaxReleasedVersion(version) {
        this._maxReleasedVersion = version;
    }
}
exports.centralSettings = new CentralSettings();
