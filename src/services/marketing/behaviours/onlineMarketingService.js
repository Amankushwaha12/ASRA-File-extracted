"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnlineMarketingService = void 0;
const decorators_1 = require("../../decorators/decorators");
const connection_1 = require("../../network/connection");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
const common_1 = require("../../version/common");
const appInformationService_1 = require("../../appInformation/appInformationService");
const session_1 = require("../../../session/session");
const common_2 = require("../../../session/common");
const eventHandler_1 = require("../../async/eventHandler");
class OnlineMarketingService {
    constructor() {
        this.sessionData = common_2.EMPTY_SESSION_DATA;
        this.onSessionDataChange = new eventHandler_1.EventHandler();
        session_1.session.onSessionDataChange.subscribe(sessionData => {
            this.sessionData = sessionData;
            this.onSessionDataChange.notify();
        });
    }
    async getBannerInfo() {
        let result = {
            BannerDisplayName: "",
            BannerContent: "",
            CSSURL: ""
        };
        try {
            let response = await connection_1.connection.get(centralRemoteConfiguration_1.centralRemoteConfiguration.marketingBannerUri);
            if (response.IsSuccess && response.oResult) {
                result = {
                    BannerContent: response.oResult.BannerContent,
                    BannerDisplayName: response.oResult.BannerDisplayName,
                    CSSURL: response.oResult.CSSURL
                };
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::getBannerInfo failed`, types_1.CentralError.parse(e));
        }
        return result;
    }
    async getNewProducts() {
        let result = [];
        try {
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.marketingNewProductsUri, {});
            if (response.IsSuccess && response.oResult) {
                response.oResult.forEach(product => {
                    result.push(product);
                });
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::getNewProducts failed`, types_1.CentralError.parse(e));
        }
        return result;
    }
    async getRecommendedProducts() {
        let request = {
            UserGuid: this.sessionData.userGuid ?? "",
            TimeToken: this.sessionData.timeToken ?? "",
            ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version)
        };
        let result = [];
        if (!this.sessionData.loggedIn) {
            return [];
        }
        try {
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.marketingRecommendedProductsUri, request);
            if (response.IsSuccess && response.oResult) {
                response.oResult.forEach(product => {
                    result.push(product);
                });
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::getRecommendedProducts failed`, types_1.CentralError.parse(e));
        }
        return result;
    }
}
exports.OnlineMarketingService = OnlineMarketingService;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("onlineService::getBannerInfo")
], OnlineMarketingService.prototype, "getBannerInfo", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("onlineService::getNewProducts")
], OnlineMarketingService.prototype, "getNewProducts", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("onlineService::getRecommendedProducts")
], OnlineMarketingService.prototype, "getRecommendedProducts", null);
