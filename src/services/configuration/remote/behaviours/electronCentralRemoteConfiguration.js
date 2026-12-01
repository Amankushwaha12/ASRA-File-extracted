"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronCentralRemoteConfiguration = void 0;
const fast_xml_parser_1 = require("fast-xml-parser");
const logger_1 = require("../../../log/logger");
const osService_1 = require("../../../os/osService");
const types_1 = require("../../../types");
const centralSettings_1 = require("../../central/centralSettings");
const connection_1 = require("../../../network/connection");
const types_2 = require("../../../network/types");
const appInformationService_1 = require("../../../appInformation/appInformationService");
const common_1 = require("../../../version/common");
const centralRemoteConfiguration_1 = require("../centralRemoteConfiguration");
const common_2 = require("./common");
const utils_1 = require("../../../utils");
const promiseFactory_1 = require("../../../async/promiseFactory");
const types_3 = require("../../../os/types");
const common_3 = require("../common");
const DEFAULT_EXTERNAL_LOGIN_TIMEOUT = 10;
class ElectronCentralRemoteConfiguration {
    constructor() {
        this.apiBaseUri = "https://register.waves.com";
        this.webBaseUri = "https://www.waves.com";
        this.isDefault = true;
        this.customHeaders = {};
        this._isOnlineInstallationAvailable = true;
        this._externalLoginTimeout = DEFAULT_EXTERNAL_LOGIN_TIMEOUT;
        this._externalLoginUrl = "https://www.waves.com/login";
        this._centralAppDownloadUrlMac = "";
        this._centralAppDownloadUrlWin = "";
        this._masteringDomain = "";
        this._brazeApiKey = "";
        this._brazeEndpoint = "";
        this.centralSVC = "CentralService";
        this.getLicensesPath = "License/MyLicenses";
        this.getInstallableProductsPath = "Products/AllProducts";
        this.getIndexMetadataPath = "Products/IndexMetadata";
        this.getInstallationContentPath = "Products/InstallationContent";
        this.getRelatedProductsPath = "Products/RelatedProducts";
        this.getInstlProductInstallInfoPath = "Products/InstallInfo";
        this.moveLicensesPath = "License/Move";
        this.recoverLicensesPath = "License/Recover";
        this.autoUpdatePath = "AutoUpdate/Updates/ByProductId";
        this.postInstallLogInfoPath = "Logger/LogInstallInfo";
        this.getBundleContentsPath = "Products/BundleContents";
        this.renameDevicePath = "Device/Rename";
        this.serverConfigInfoPath = "Environment/ServerConfigInfo";
        this.googleAnalyticsCollect = "GA/Collect";
        this.marketingNewProducts = "Marketing/NewProducts";
        this.marketingRecommendedProducts = "Marketing/RecommendedProducts";
        this.marketingBanner = "Marketing/MarketingBanner";
        this.marketingPersonalizedBanners = "Marketing/PersonalizedBanners";
        this.notificationCount = "ClientNotifications/Count";
        this.notificationList = "ClientNotifications/List";
        this.notificationSave = "ClientNotifications/Save";
        this.getAioOwner = "License/AioOwner";
        this.sessionManagerService = "SessionManagerService";
        this.sessionManagerAccountsPath = "Accounts";
        this.sessionManagerLoginMethod = "Login";
        this.sessionManagerRenewMethod = "RenewToken";
        this.sessionManagerLogoutMethod = "Logout";
        this.sessionManagerAuthenticateMethod = "CheckToken";
        this.sessionManagerEnvironmentPath = "Environment";
        this.sessionManagerEnvironmentInfoMethod = "EnvironmentInfo";
        this.sessionManagerUsersPath = "Users";
        this.sessionManagerUserDetailsMethod = "UserDetails";
        this.updateUserConsentPath = "SaveConsent";
        this.shareToken = "ShareToken";
        let wlsFileName = osService_1.osService.concatPath(osService_1.osService.wavesPreferencePath, "wls.config");
        try {
            if (!osService_1.osService.existsSync(wlsFileName)) {
                logger_1.logger.verbose("BaseCentralRemoteConfiguration::init using defaults");
            }
            else {
                let fileContent = osService_1.osService.readFileSync(wlsFileName);
                let wlsConfig = new fast_xml_parser_1.XMLParser().parse(fileContent)?.WLSConfig;
                if (!!wlsConfig) {
                    if (!!wlsConfig.DLURLPrefix) {
                        let newBaseUri = wlsConfig.DLURLPrefix?.replace(/[\/\\]*$/, "");
                        if (newBaseUri.toLocaleLowerCase() !== this.apiBaseUri.toLocaleLowerCase()) {
                            this.apiBaseUri = newBaseUri;
                            this.isDefault = false;
                        }
                        logger_1.logger.verbose("BaseCentralRemoteConfiguration::init using server", this.apiBaseUri);
                    }
                    if (!!wlsConfig.CustomHeaders) {
                        for (let key of Object.keys(wlsConfig.CustomHeaders)) {
                            logger_1.logger.verbose("BaseCentralRemoteConfiguration::init using custom header", key, wlsConfig.CustomHeaders[key]);
                            this.customHeaders[key] = wlsConfig.CustomHeaders[key];
                        }
                    }
                }
            }
        }
        catch (e) {
            logger_1.logger.verbose("BaseCentralRemoteConfiguration::init unable to read configuration file", types_1.CentralError.parse(e).message);
        }
        return this;
    }
    setDataPersistenceBehaviour(behaviour) {
        this.dataPersistenceBehaviour = behaviour;
    }
    async refreshServerInfo() {
        let result = { ...common_2.EMPTY_SERVER_INFO_RESULT };
        this._externalLoginUrl = await this.dataPersistenceBehaviour.load(common_3.EXTERNAL_LOGIN_URL) || this._externalLoginUrl;
        try {
            if (await connection_1.connection.getNetworkStatus() === types_2.eOnlineStatus.noNetwork) {
                return result;
            }
            await (0, promiseFactory_1.whenAll)([
                this.updateCentralServerInfo().then(csr => {
                    result = { ...result, ...csr };
                }),
                this.updateExternalLoginInfo()
            ]);
            this.dataPersistenceBehaviour.saveSync(common_3.EXTERNAL_LOGIN_URL, this._externalLoginUrl);
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::refreshServerInfo failed`, types_1.CentralError.parse(e));
        }
        return result;
    }
    async updateCentralServerInfo() {
        let result = {};
        try {
            let versionString = (0, common_1.versionToString)(appInformationService_1.appInformationService.version);
            let response = await connection_1.connection.get(`${centralRemoteConfiguration_1.centralRemoteConfiguration.serverConfigInfoUri}/${versionString}`);
            if (response?.IsSuccess && response?.oResult) {
                let serverDataVersion = (0, common_1.extractVersionFromString)(response.oResult.Version);
                result = {
                    ...result, version: serverDataVersion, isActive: response.oResult.IsActive, description: response.oResult.Description,
                    maxReleasedVersion: response.oResult.MaxReleasedVersion || 0, studioVerseVersionID: response.oResult.StudioVerseVersionID,
                    illugenVersionID: response.oResult.IllugenVersionID,
                    svMixUnlockVersionID: response.oResult.SVMixUnlockVersionID,
                    nksMappingsVersionID: response.oResult.NKSMappingsVersionID,
                    lv1ReleasedVersion: response.oResult.Lv1ReleasedVersion,
                    lv1VersionID: response.oResult.Lv1VersionID
                };
                this._isOnlineInstallationAvailable = (0, utils_1.trueOrUndefined)(response.oResult.IsOnlineInstallationAvailable);
                this.webBaseUri = response.oResult.OnlineStoreDomain || this.webBaseUri;
                this._centralAppDownloadUrlMac = response.oResult.CentralAppDownloadUrlMac;
                this._centralAppDownloadUrlWin = response.oResult.CentralAppDownloadUrlWin;
                this._masteringDomain = response.oResult.MasteringDomain;
                this._brazeApiKey = response.oResult.BrazeAPIKey || "";
                this._brazeEndpoint = response.oResult.BrazeEndpoint || "";
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::updateServerInfo failed to update`, types_1.CentralError.parse(e));
        }
        return result;
    }
    async getAioOwnerUserInfo(sessionData, deviceID) {
        let result = {
            userName: "",
            userGuid: ""
        };
        let request = {
            TimeToken: sessionData.timeToken,
            UserGuid: sessionData.userGuid,
            ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version),
            DeviceID: deviceID,
        };
        try {
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.getAioOwnerUri, request);
            if (response?.IsSuccess && response?.oResult) {
                result = {
                    userGuid: response.oResult.UserGuid,
                    userName: response.oResult.UserName
                };
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::getAioUserInfo failed`, types_1.CentralError.parse(e));
        }
        return result;
    }
    async updateExternalLoginInfo() {
        this._externalLoginUrl = `${this.webBaseUri}/login`;
        try {
            let response = await connection_1.connection.get(this.loginServerConfigInfoUri);
            if (!response?.CmsLoginUrl) {
            }
            else if (/^[a-zA-Z0-9_\-+]/.test(response.CmsLoginUrl)) {
                this._externalLoginUrl = response.CmsLoginUrl;
            }
            else {
                this._externalLoginUrl = `${this.apiBaseUri}/${response.CmsLoginUrl.replace(/^\//, "")}`;
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::updateExternalLoginInfo failed to update`, types_1.CentralError.parse(e));
        }
    }
    centralUri(methodName) {
        return `${this.apiBaseUri}/${this.centralSVC}/${methodName}`;
    }
    sessionManagerUri(path, method) {
        return `${this.apiBaseUri}/${this.sessionManagerService}/${path}/${method}`;
    }
    get getLicenseUri() {
        return this.centralUri(this.getLicensesPath);
    }
    get getInstallableProductsUri() {
        return this.centralUri(this.getInstallableProductsPath);
    }
    get getIndexMetadataUri() {
        return this.centralUri(this.getIndexMetadataPath);
    }
    get getInstlProductInstallInfoUri() {
        return this.centralUri(this.getInstlProductInstallInfoPath);
    }
    get getInstallationContentUri() {
        return this.centralUri(this.getInstallationContentPath);
    }
    get getRelatedProductsUri() {
        return this.centralUri(this.getRelatedProductsPath);
    }
    get moveLicensesUri() {
        return this.centralUri(this.moveLicensesPath);
    }
    get recoverLicensesUri() {
        return this.centralUri(this.recoverLicensesPath);
    }
    get postInstallLogInfoUri() {
        return this.centralUri(this.postInstallLogInfoPath);
    }
    get getBundleContentsUri() {
        return this.centralUri(this.getBundleContentsPath);
    }
    get renameDeviceUri() {
        return this.centralUri(this.renameDevicePath);
    }
    get getUserDetailsUri() {
        return this.sessionManagerUri(this.sessionManagerUsersPath, this.sessionManagerUserDetailsMethod);
    }
    get serverConfigInfoUri() {
        return this.centralUri(this.serverConfigInfoPath);
    }
    get getAioOwnerUri() {
        return this.centralUri(this.getAioOwner);
    }
    get marketingNewProductsUri() {
        return this.centralUri(this.marketingNewProducts);
    }
    get marketingRecommendedProductsUri() {
        return this.centralUri(this.marketingRecommendedProducts);
    }
    get marketingBannerUri() {
        return this.centralUri(this.marketingBanner);
    }
    get marketingPersonalizedBannersUri() {
        return this.centralUri(this.marketingPersonalizedBanners);
    }
    get googleAnalyticsCollectUri() {
        return this.centralUri(this.googleAnalyticsCollect);
    }
    get loginUri() {
        return this.sessionManagerUri(this.sessionManagerAccountsPath, this.sessionManagerLoginMethod);
    }
    get logoutUri() {
        return this.sessionManagerUri(this.sessionManagerAccountsPath, this.sessionManagerLogoutMethod);
    }
    get loginServerConfigInfoUri() {
        return `${this.sessionManagerUri(this.sessionManagerEnvironmentPath, this.sessionManagerEnvironmentInfoMethod)}/${centralSettings_1.centralSettings.appCode}`;
    }
    get renewTokenUri() {
        return this.sessionManagerUri(this.sessionManagerAccountsPath, this.sessionManagerRenewMethod);
    }
    get authenticateLoginTokenUri() {
        return this.sessionManagerUri(this.sessionManagerAccountsPath, this.sessionManagerAuthenticateMethod);
    }
    get externalLoginUrl() {
        return this._externalLoginUrl;
    }
    get getAutoUpdateUri() {
        return `${this.apiBaseUri}/${this.autoUpdatePath}/${centralSettings_1.centralSettings.productID}`;
    }
    get isOnlineInstallationAvailable() {
        return this._isOnlineInstallationAvailable;
    }
    get externalLoginTimeout() {
        return this._externalLoginTimeout;
    }
    get updateUserConsentUri() {
        return this.sessionManagerUri(this.sessionManagerUsersPath, this.updateUserConsentPath);
    }
    get notificationCountUri() {
        return this.centralUri(this.notificationCount);
    }
    get notificationListUri() {
        return this.centralUri(this.notificationList);
    }
    get notificationSaveUri() {
        return this.centralUri(this.notificationSave);
    }
    get shareUserLoginUri() {
        return this.sessionManagerUri(this.sessionManagerAccountsPath, this.shareToken);
    }
    centralAppDownloadUrl(targetOS) {
        return (targetOS === types_3.eOSType.mac) ? this._centralAppDownloadUrlMac : this._centralAppDownloadUrlWin;
    }
    get masteringDomain() {
        return this._masteringDomain;
    }
    get brazeApiKey() {
        return this._brazeApiKey;
    }
    get brazeEndpoint() {
        return this._brazeEndpoint;
    }
}
exports.ElectronCentralRemoteConfiguration = ElectronCentralRemoteConfiguration;
