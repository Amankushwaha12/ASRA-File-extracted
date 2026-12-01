"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.personalizedBannerService = exports.PersonalizedBannerService = void 0;
const types_1 = require("./types");
const common_1 = require("../../session/common");
const eventHandler_1 = require("../async/eventHandler");
const decorators_1 = require("../decorators/decorators");
const common_2 = require("../version/common");
const appInformationService_1 = require("../appInformation/appInformationService");
const types_2 = require("../network/types");
const centralRemoteConfiguration_1 = require("../configuration/remote/centralRemoteConfiguration");
const promiseFactory_1 = require("../async/promiseFactory");
const osService_1 = require("../os/osService");
const connection_1 = require("../network/connection");
const logger_1 = require("../log/logger");
const types_3 = require("../types");
const session_1 = require("../../session/session");
const wavesData_1 = require("../configuration/waves/wavesData");
const utils_1 = require("../utils");
const personalizedBannerStore_1 = require("./stores/personalizedBannerStore");
class PersonalizedBannerService {
    constructor() {
        this.sessionData = common_1.EMPTY_SESSION_DATA;
        this.banners = null;
        this.storedUserGuid = types_1.LOGGED_OUT_USER_GUID;
        this.onMarketingBannersChanged = new eventHandler_1.RetroactiveEventHandler();
        this.installProductsLargeCampaign = "install-products-large-banner";
        this.installProductsSmallCampaign = "install-products-small-banner";
        this.licensesLargeCampaign = "licenses-large-banner";
        this.licensesSmallCampaign = "licenses-small-banner";
        this.offlineLargeCampaign = "offline-large-banner";
        this.settingsLargeCampaign = "settings-large-banner";
        this.supportLargeCampaign = "support-large-banner";
        this.subscriptionLargeCampaign = "subscription-large-banner";
        this.studioVerseLargeCampaign = "studio-verse-large-banner";
        this.PREFETCH_MAX_TIME_WHEN_ONLINE_MS = 1500;
        this.PREFETCH_MAX_TIME_WHEN_OFFLINE_MS = 250;
    }
    init(persistenceBehaviour) {
        personalizedBannerStore_1.personalizedBannerStore.init(persistenceBehaviour);
        session_1.session.onSessionDataChange.subscribe(async (sessionData) => {
            if (sessionData.userGuid != this.storedUserGuid) {
                this.storedUserGuid = sessionData.userGuid;
                this.sessionData = sessionData;
                this.banners = null;
                this.onMarketingBannersChanged.notify();
                await this.loadPersonalizedBanners();
            }
        });
    }
    async prefetchPersonalizedBanners() {
        try {
            let request = {
                UserGuid: this.sessionData.userGuid.length ? this.sessionData.userGuid : types_1.LOGGED_OUT_USER_GUID,
                TimeToken: this.sessionData.timeToken.length ? this.sessionData.timeToken : types_1.LOGGED_OUT_TIME_TOKEN,
                ClientAppVersion: (0, common_2.versionToString)(appInformationService_1.appInformationService.version)
            };
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.marketingPersonalizedBannersUri, request);
            if (response.IsSuccess && response.oResult) {
                let metadataChanged = this.isBannerInfoChanged(response.oResult);
                personalizedBannerStore_1.personalizedBannerStore.save(response.oResult);
                if (!metadataChanged) {
                    let hydrated = await this.tryHydrateBannersFromExistingCache(response.oResult);
                    if (hydrated) {
                        personalizedBannerStore_1.personalizedBannerStore.saveHydrated(response.oResult);
                        this.updatePersonalizedBanners(hydrated);
                        return;
                    }
                }
                let bannersList = [];
                await (0, promiseFactory_1.whenAll)(response.oResult.map(async (m, index) => {
                    let cachedUri = osService_1.osService.concatPath(osService_1.osService.internalCachePath, "Images", osService_1.osService.extractName(m.image));
                    let downloaded = await connection_1.connection.download(m.image, cachedUri);
                    let image = "";
                    if (downloaded) {
                        image = cachedUri;
                    }
                    bannersList[index] = { ...m, image: image };
                }));
                if (bannersList.length === response.oResult.length && bannersList.every(b => !!b.image)) {
                    personalizedBannerStore_1.personalizedBannerStore.saveHydrated(response.oResult);
                    this.updatePersonalizedBanners(bannersList);
                }
                else {
                    logger_1.logger.warn("PersonalizedBannerService::prefetchPersonalizedBanners incomplete data, keeping existing banners", [...(bannersList || [])]);
                    await this.tryRestorePersonalizedBannersFromCache();
                }
                return;
            }
            await this.tryRestorePersonalizedBannersFromCache();
        }
        catch (e) {
            logger_1.logger.warn("PersonalizedBannerService::prefetchPersonalizedBanners failed", types_3.CentralError.parse(e));
            await this.tryRestorePersonalizedBannersFromCache();
        }
    }
    async tryHydrateBannersFromExistingCache(remoteBanners) {
        let bannersList = [];
        await (0, promiseFactory_1.whenAll)(remoteBanners.map(async (m, index) => {
            let cachedUri = osService_1.osService.concatPath(osService_1.osService.internalCachePath, "Images", osService_1.osService.extractName(m.image));
            let image = (await osService_1.osService.exists(cachedUri)) ? cachedUri : "";
            bannersList[index] = { ...m, image };
        }));
        if (bannersList.length !== remoteBanners.length || !bannersList.every(b => b && !!b.image)) {
            return null;
        }
        return bannersList;
    }
    async tryRestorePersonalizedBannersFromCache() {
        let cachedHydratedInfo = personalizedBannerStore_1.personalizedBannerStore.loadHydratedSync();
        if (cachedHydratedInfo.length) {
            let hydratedFromPersisted = await this.tryHydrateBannersFromExistingCache(cachedHydratedInfo);
            if (hydratedFromPersisted) {
                this.updatePersonalizedBanners(hydratedFromPersisted);
                return true;
            }
        }
        let cachedInfo = personalizedBannerStore_1.personalizedBannerStore.loadSync();
        if (!cachedInfo.length) {
            return false;
        }
        let hydratedFromLatest = await this.tryHydrateBannersFromExistingCache(cachedInfo);
        if (!hydratedFromLatest) {
            return false;
        }
        personalizedBannerStore_1.personalizedBannerStore.saveHydrated(cachedInfo);
        this.updatePersonalizedBanners(hydratedFromLatest);
        return true;
    }
    updatePersonalizedBanners(banners) {
        if (!banners.length) {
            this.banners = null;
            this.onMarketingBannersChanged.notify();
            return;
        }
        let personaValues = {
            small: { url: "", image: "", type: types_1.eBannerType.small, priority: 0 },
            large: { url: "", image: "", type: types_1.eBannerType.large, priority: 0 },
            offers: []
        };
        const bannersOrderedByPriority = [...banners].sort((a, b) => a.priority - b.priority);
        for (let banner of bannersOrderedByPriority) {
            switch (banner.type) {
                case types_1.eBannerType.large:
                    personaValues = { ...personaValues, large: { url: banner.url, image: banner.image, type: types_1.eBannerType.large, priority: banner.priority } };
                    break;
                case types_1.eBannerType.small:
                    personaValues = { ...personaValues, small: { url: banner.url, image: banner.image, type: types_1.eBannerType.small, priority: banner.priority } };
                    break;
                case types_1.eBannerType.myoffer:
                default:
                    personaValues.offers.push({ image: banner.image, url: banner.url, type: types_1.eBannerType.myoffer, priority: banner.priority });
            }
        }
        this.banners = personaValues;
        this.onMarketingBannersChanged.notify();
    }
    isBannerInfoChanged(banners) {
        let storedBannersInfo = personalizedBannerStore_1.personalizedBannerStore.loadSync();
        if (banners.length !== storedBannersInfo.length) {
            return true;
        }
        return banners.some((banner, index) => banner.image !== storedBannersInfo[index].image || banner.url !== storedBannersInfo[index].url);
    }
    getPersonaBanners() {
        return this.banners;
    }
    getLicensesMarketingLinkLarge() {
        return this.banners ? wavesData_1.wavesData.addServerAndCampaign(this.banners.large.url, this.licensesLargeCampaign) : null;
    }
    getLicensesMarketingLinkSmall() {
        return this.banners ? wavesData_1.wavesData.addServerAndCampaign(this.banners.small.url, this.licensesSmallCampaign) : null;
    }
    getOfflineMarketingLinkLarge() {
        return this.banners ? wavesData_1.wavesData.addServerAndCampaign(this.banners.large.url, this.offlineLargeCampaign) : null;
    }
    getProductsMarketingLinkLarge() {
        return this.banners ? wavesData_1.wavesData.addServerAndCampaign(this.banners.large.url, this.installProductsLargeCampaign) : null;
    }
    getProductsMarketingLinkSmall() {
        return this.banners ? wavesData_1.wavesData.addServerAndCampaign(this.banners.small.url, this.installProductsSmallCampaign) : null;
    }
    getSettingsMarketingLinkLarge() {
        return this.banners ? wavesData_1.wavesData.addServerAndCampaign(this.banners.large.url, this.settingsLargeCampaign) : null;
    }
    getSupportMarketingLinkLarge() {
        return this.banners ? wavesData_1.wavesData.addServerAndCampaign(this.banners.large.url, this.supportLargeCampaign) : null;
    }
    getSubscriptionMarketingLinkLarge() {
        return this.banners ? wavesData_1.wavesData.addServerAndCampaign(this.banners.large.url, this.subscriptionLargeCampaign) : null;
    }
    getStudioVerseMarketingLinkLarge() {
        return this.banners ? wavesData_1.wavesData.addServerAndCampaign(this.banners.large.url, this.studioVerseLargeCampaign) : null;
    }
    async loadPersonalizedBanners() {
        let isOnline = await connection_1.connection.getNetworkStatus() !== types_2.eOnlineStatus.noNetwork;
        let maxWaitTime = isOnline ? this.PREFETCH_MAX_TIME_WHEN_ONLINE_MS : this.PREFETCH_MAX_TIME_WHEN_OFFLINE_MS;
        let prefetchPersonalBannersPromise = this.prefetchPersonalizedBanners();
        await (0, promiseFactory_1.first)([prefetchPersonalBannersPromise, (0, utils_1.sleep)(maxWaitTime)]);
    }
}
exports.PersonalizedBannerService = PersonalizedBannerService;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("prefetchPersonalizedBanners")
], PersonalizedBannerService.prototype, "prefetchPersonalizedBanners", null);
exports.personalizedBannerService = new PersonalizedBannerService();
