"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnlineNotificationService = void 0;
const decorators_1 = require("../../decorators/decorators");
const connection_1 = require("../../network/connection");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
const common_1 = require("../../../session/common");
const eventHandler_1 = require("../../async/eventHandler");
const session_1 = require("../../../session/session");
const common_2 = require("../../version/common");
const appInformationService_1 = require("../../appInformation/appInformationService");
class OnlineNotificationService {
    constructor() {
        this.sessionData = common_1.EMPTY_SESSION_DATA;
        this.onSessionDataChange = new eventHandler_1.EventHandler();
        session_1.session.onSessionDataChange.subscribe(sessionData => {
            this.sessionData = sessionData;
            this.onSessionDataChange.notify();
        });
    }
    async getCount() {
        let request = {
            UserGuid: this.sessionData.userGuid,
            TimeToken: this.sessionData.timeToken,
            ClientAppVersion: (0, common_2.versionToString)(appInformationService_1.appInformationService.version)
        };
        let result = -1;
        try {
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.notificationCountUri, request);
            if (response.IsSuccess && response.oResult) {
                result = response.oResult.statusCode === 0 ? response.oResult.count : -1;
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::getNotifications failed`, types_1.CentralError.parse(e));
        }
        return result;
    }
    async getNotificationList() {
        let request = {
            UserGuid: this.sessionData.userGuid,
            TimeToken: this.sessionData.timeToken,
            ClientAppVersion: (0, common_2.versionToString)(appInformationService_1.appInformationService.version),
            channel: 2
        };
        let result = [];
        try {
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.notificationListUri, request);
            if (response.IsSuccess && response.oResult) {
                result = response.oResult.notifications.map(notification => ({
                    text: notification.ntfText,
                    ctaText: notification.ctaText,
                    url: notification.ctaUrl,
                    icon: notification.icon,
                    displayDate: notification.displayDateFormat,
                    isRead: notification.isRead === "true",
                    guid: notification.userNTFGUID
                }));
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::getNotifications failed`, types_1.CentralError.parse(e));
        }
        return result;
    }
    async save(notification, action) {
        let request = {
            UserGuid: this.sessionData.userGuid,
            TimeToken: this.sessionData.timeToken,
            ClientAppVersion: (0, common_2.versionToString)(appInformationService_1.appInformationService.version),
            channel: 2,
            actionId: action,
            userNTFGUID: notification.guid
        };
        let result = false;
        try {
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.notificationSaveUri, request);
            result = response.statusCode === 0;
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::save failed, actionId: ${action}, guid: ${notification.guid}`, types_1.CentralError.parse(e));
        }
        return result;
    }
}
exports.OnlineNotificationService = OnlineNotificationService;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("onlineNotificationService::getCount")
], OnlineNotificationService.prototype, "getCount", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("onlineNotificationService::getNotificationList")
], OnlineNotificationService.prototype, "getNotificationList", null);
