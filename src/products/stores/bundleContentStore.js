"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bundleContentStore = void 0;
const decorators_1 = require("../../services/decorators/decorators");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const connection_1 = require("../../services/network/connection");
const types_1 = require("../../services/types");
const logger_1 = require("../../services/log/logger");
const common_1 = require("../../services/version/common");
const centralRemoteConfiguration_1 = require("../../services/configuration/remote/centralRemoteConfiguration");
const osService_1 = require("../../services/os/osService");
const baseProductStore_1 = require("./baseProductStore");
const BUNDLE_CONTENT = "BUNDLE_CONTENT";
const ARTIST_PLUGINS_PREFIX = /^Artist Signature/i;
class BundleContentStore extends baseProductStore_1.BaseProductStore {
    constructor() {
        super(...arguments);
        this.keys = [BUNDLE_CONTENT];
    }
    async getBundleContent(sessionData, versionID) {
        let result = [];
        let resultContents = await this.getCacheMapAndAddIfMissing(sessionData, [versionID]);
        if (resultContents.has(versionID)) {
            result.push(...resultContents.get(versionID).map(p => p.name).filter(name => !ARTIST_PLUGINS_PREFIX.test(name)));
        }
        return result;
    }
    getPluginsByVersionID(versionID) {
        let result = [];
        let cachedTuples = this.storageBehaviour.loadSync(BUNDLE_CONTENT);
        if (cachedTuples) {
            let bundleContentTuple = cachedTuples.find(cachedTuple => cachedTuple[0] === versionID);
            if (bundleContentTuple) {
                result = bundleContentTuple[1];
            }
        }
        return result;
    }
    async update(sessionData) {
        if (!sessionData.loggedIn) {
            return false;
        }
        await this.getCacheMapAndAddIfMissing(sessionData, []);
        return true;
    }
    async getCacheMapAndAddIfMissing(sessionData, versionIDs) {
        let cachedTuples = this.storageBehaviour.loadSync(BUNDLE_CONTENT);
        let cachedMap = cachedTuples ? new Map(cachedTuples) : new Map();
        let missingVersionIDs = versionIDs.filter(vid => !cachedMap.has(vid)).map(vid => {
            return { VersionId: vid };
        });
        if (cachedMap.size == 0 || missingVersionIDs.length > 0) {
            let request = {
                TimeToken: sessionData.timeToken,
                UserGuid: sessionData.userGuid,
                ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version),
                VersionIdList: missingVersionIDs,
                IsAio: osService_1.osService.metadata.isAIO,
                IsVenue: osService_1.osService.metadata.isVenue
            };
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.getBundleContentsUri, request);
            logger_1.logger.info("BundleContentStore::getCacheMapAndAddIfMissing server has responded success?", response.IsSuccess);
            if (!response || !response.IsSuccess || !response.oResult) {
                let errorMessage = response && response.Exception ? types_1.CentralError.parse(response.Exception).message : "An unspecified error has occurred on the server";
                throw new Error(errorMessage);
            }
            if (response.oResult.Bundles) {
                let latestTuples = this.storageBehaviour.loadSync(BUNDLE_CONTENT);
                let latestMap = latestTuples ? new Map(latestTuples) : new Map();
                for (let bundle of response.oResult.Bundles) {
                    let contents = bundle.Plugins.map(p => {
                        return {
                            name: p.DisplayName,
                            version: (0, common_1.extractVersionFromString)(p.VersionString || "0"),
                            productID: p.ProductId,
                            versionID: p.VersionID
                        };
                    }).sort((a, b) => a.name.localeCompare(b.name));
                    latestMap.set(bundle.VersionID, contents);
                    cachedMap.set(bundle.VersionID, contents);
                }
                this.storageBehaviour.saveSync(BUNDLE_CONTENT, Array.from(latestMap));
            }
        }
        return cachedMap;
    }
}
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("BundleContentStore::update")
], BundleContentStore.prototype, "update", null);
exports.bundleContentStore = new BundleContentStore();
