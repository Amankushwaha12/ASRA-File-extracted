"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gaMeasurementProtocol = exports.GaMeasurementProtocol = void 0;
const session_1 = require("../../../session/session");
const types_1 = require("../../../session/behaviours/types");
const connection_1 = require("../../network/connection");
const types_2 = require("../../network/types");
const common_1 = require("../../version/common");
const appInformationService_1 = require("../../appInformation/appInformationService");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const logger_1 = require("../../log/logger");
const types_3 = require("../../types");
const userSettings_1 = require("../../configuration/user/userSettings");
class GaMeasurementProtocol {
    async collect(events, sessionData) {
        try {
            if (!GaMeasurementProtocol.isCollectionEnabled()) {
                return true;
            }
            if (await connection_1.connection.getNetworkStatus() === types_2.eOnlineStatus.noNetwork || !sessionData.loggedIn) {
                return false;
            }
            let request = {
                TimeToken: sessionData.timeToken,
                UserGuid: sessionData.userGuid,
                ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version),
                events: events
            };
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.googleAnalyticsCollectUri, request);
            return response.IsSuccess;
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::googleAnalyticsCollectEvent failed`, types_3.CentralError.parse(e));
            return false;
        }
    }
    static isCollectionEnabled() {
        return !userSettings_1.userSettings.advancedMode.disableBIInformationCollection &&
            session_1.session.currentUserDetails?.consentType === types_1.eConsentType.optInApproved;
    }
}
exports.GaMeasurementProtocol = GaMeasurementProtocol;
exports.gaMeasurementProtocol = new GaMeasurementProtocol();
