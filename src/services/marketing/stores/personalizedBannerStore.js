"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.personalizedBannerStore = void 0;
const PERSONALIZED_BANNERS_INFO_STORAGE_KEY = "PersonalizedBannersInfo";
const PERSONALIZED_BANNERS_HYDRATED_INFO_STORAGE_KEY = "PersonalizedBannersHydratedInfo";
class PersonalizedBannerStore {
    init(storageBehaviour) {
        this.storageBehaviour = storageBehaviour;
    }
    async load() {
        return await this.storageBehaviour.load(PERSONALIZED_BANNERS_INFO_STORAGE_KEY) || [];
    }
    loadSync() {
        return this.storageBehaviour.loadSync(PERSONALIZED_BANNERS_INFO_STORAGE_KEY) || [];
    }
    save(banners) {
        this.storageBehaviour.saveSync(PERSONALIZED_BANNERS_INFO_STORAGE_KEY, banners.map(banner => ({ ...banner })));
    }
    loadHydratedSync() {
        return this.storageBehaviour.loadSync(PERSONALIZED_BANNERS_HYDRATED_INFO_STORAGE_KEY) || [];
    }
    saveHydrated(banners) {
        this.storageBehaviour.saveSync(PERSONALIZED_BANNERS_HYDRATED_INFO_STORAGE_KEY, banners.map(banner => ({ ...banner })));
    }
}
exports.personalizedBannerStore = new PersonalizedBannerStore();
