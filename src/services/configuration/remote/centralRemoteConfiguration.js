"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.centralRemoteConfiguration = void 0;
const common_1 = require("../../version/common");
const common_2 = require("./common");
const utils_1 = require("../../utils");
class CentralRemoteConfiguration {
    init(behavior, dataPersistenceBehaviour) {
        this.remoteBehaviour = behavior;
        this.setDataPersistenceBehaviour(dataPersistenceBehaviour);
        this.remoteBehaviour.setDataPersistenceBehaviour(dataPersistenceBehaviour);
        (0, utils_1.globalize)(this);
    }
    setDataPersistenceBehaviour(behaviour) {
        this.dataPersistenceBehaviour = behaviour;
    }
    async refreshServerInfo() {
        let currentDataVersion = await this.dataPersistenceBehaviour.load(common_2.DATA_VERSION);
        let result = await this.remoteBehaviour.refreshServerInfo();
        if (!currentDataVersion || ((0, common_1.compareVersions)(result.version, currentDataVersion) > 0)) {
            this.dataPersistenceBehaviour.reset();
            currentDataVersion = result.version;
        }
        currentDataVersion && this.dataPersistenceBehaviour.saveSync(common_2.DATA_VERSION, currentDataVersion);
        return result;
    }
    async getAioOwnerUserInfo(sessionData, deviceID) {
        return this.remoteBehaviour.getAioOwnerUserInfo(sessionData, deviceID);
    }
    get isDefault() {
        return this.remoteBehaviour.isDefault;
    }
    get apiBaseUri() {
        return this.remoteBehaviour.apiBaseUri;
    }
    get getAutoUpdateUri() {
        return this.remoteBehaviour.getAutoUpdateUri;
    }
    get getBundleContentsUri() {
        return this.remoteBehaviour.getBundleContentsUri;
    }
    get getInstallableProductsUri() {
        return this.remoteBehaviour.getInstallableProductsUri;
    }
    get getInstallationContentUri() {
        return this.remoteBehaviour.getInstallationContentUri;
    }
    get getRelatedProductsUri() {
        return this.remoteBehaviour.getRelatedProductsUri;
    }
    get getIndexMetadataUri() {
        return this.remoteBehaviour.getIndexMetadataUri;
    }
    get getLicenseUri() {
        return this.remoteBehaviour.getLicenseUri;
    }
    get getUserDetailsUri() {
        return this.remoteBehaviour.getUserDetailsUri;
    }
    get serverConfigInfoUri() {
        return this.remoteBehaviour.serverConfigInfoUri;
    }
    get googleAnalyticsCollectUri() {
        return this.remoteBehaviour.googleAnalyticsCollectUri;
    }
    get marketingBannerUri() {
        return this.remoteBehaviour.marketingBannerUri;
    }
    get marketingNewProductsUri() {
        return this.remoteBehaviour.marketingNewProductsUri;
    }
    get marketingRecommendedProductsUri() {
        return this.remoteBehaviour.marketingRecommendedProductsUri;
    }
    get marketingPersonalizedBannersUri() {
        return this.remoteBehaviour.marketingPersonalizedBannersUri;
    }
    get loginUri() {
        return this.remoteBehaviour.loginUri;
    }
    get logoutUri() {
        return this.remoteBehaviour.logoutUri;
    }
    get renewTokenUri() {
        return this.remoteBehaviour.renewTokenUri;
    }
    get moveLicensesUri() {
        return this.remoteBehaviour.moveLicensesUri;
    }
    get postInstallLogInfoUri() {
        return this.remoteBehaviour.postInstallLogInfoUri;
    }
    get recoverLicensesUri() {
        return this.remoteBehaviour.recoverLicensesUri;
    }
    get renameDeviceUri() {
        return this.remoteBehaviour.renameDeviceUri;
    }
    get webBaseUri() {
        return this.remoteBehaviour.webBaseUri;
    }
    get isOnlineInstallationAvailable() {
        return this.remoteBehaviour.isOnlineInstallationAvailable;
    }
    get customHeaders() {
        return this.remoteBehaviour.customHeaders;
    }
    get externalLoginTimeout() {
        return this.remoteBehaviour.externalLoginTimeout;
    }
    get externalLoginUrl() {
        return this.remoteBehaviour.externalLoginUrl;
    }
    get authenticateLoginTokenUri() {
        return this.remoteBehaviour.authenticateLoginTokenUri;
    }
    get updateUserConsentUri() {
        return this.remoteBehaviour.updateUserConsentUri;
    }
    get shareUserLoginUri() {
        return this.remoteBehaviour.shareUserLoginUri;
    }
    get notificationCountUri() {
        return this.remoteBehaviour.notificationCountUri;
    }
    get notificationListUri() {
        return this.remoteBehaviour.notificationListUri;
    }
    get notificationSaveUri() {
        return this.remoteBehaviour.notificationSaveUri;
    }
    get getAioOwnerUri() {
        return this.remoteBehaviour.getAioOwnerUri;
    }
    centralAppDownloadUrl(targetOS) {
        return this.remoteBehaviour.centralAppDownloadUrl(targetOS);
    }
    get masteringDomain() {
        return this.remoteBehaviour.masteringDomain;
    }
    get brazeApiKey() {
        return this.remoteBehaviour.brazeApiKey;
    }
    get brazeEndpoint() {
        return this.remoteBehaviour.brazeEndpoint;
    }
}
exports.centralRemoteConfiguration = new CentralRemoteConfiguration();
