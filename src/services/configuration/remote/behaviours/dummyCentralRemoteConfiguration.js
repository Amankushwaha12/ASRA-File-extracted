"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DummyCentralRemoteConfiguration = void 0;
class DummyCentralRemoteConfiguration {
    constructor() {
        this.apiBaseUri = "https://register.waves.com";
        this.webBaseUri = "https://www.waves.com";
        this.externalLoginUrl = "";
        this.authenticateLoginTokenUri = "";
        this.loginUri = "";
        this.logoutUri = "";
        this.renewTokenUri = "";
        this.getLicenseUri = "";
        this.getInstallableProductsUri = "";
        this.getIndexMetadataUri = "";
        this.moveLicensesUri = "";
        this.recoverLicensesUri = "";
        this.getAutoUpdateUri = "";
        this.getInstallationContentUri = "";
        this.postInstallLogInfoUri = "";
        this.getBundleContentsUri = "";
        this.renameDeviceUri = "";
        this.getUserDetailsUri = "";
        this.serverConfigInfoUri = "";
        this.getAioOwnerUri = "";
        this.googleAnalyticsCollectUri = "";
        this.updateUserConsentUri = "";
        this.marketingNewProductsUri = "";
        this.marketingBannerUri = "";
        this.marketingRecommendedProductsUri = "";
        this.marketingPersonalizedBannersUri = "";
        this.getRelatedProductsUri = "";
        this.shareUserLoginUri = "";
        this.notificationCountUri = "";
        this.notificationListUri = "";
        this.notificationSaveUri = "";
        this.customHeaders = {};
        this.isDefault = true;
        this.isOnlineInstallationAvailable = true;
        this.externalLoginTimeout = 0;
        this.masteringDomain = "";
        this.brazeApiKey = "";
        this.brazeEndpoint = "";
        this.centralAppDownloadUrl = () => "";
    }
    async refreshServerInfo() {
        return {
            description: "",
            isActive: true,
            version: { major: 0, minor: 0, fix: 0, revision: 0 },
            maxReleasedVersion: 0,
            studioVerseVersionID: 0,
            svMixUnlockVersionID: 0,
            illugenVersionID: 0,
            nksMappingsVersionID: 0,
            lv1ReleasedVersion: 0,
            lv1VersionID: 0
        };
    }
    ;
    async getAioOwnerUserInfo(sessionData, deviceID) {
        return Promise.resolve({
            userName: "",
            userGuid: ""
        });
    }
    setDataPersistenceBehaviour(behaviour) { }
}
exports.DummyCentralRemoteConfiguration = DummyCentralRemoteConfiguration;
