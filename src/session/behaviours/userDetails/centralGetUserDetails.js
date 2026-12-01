"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CentralGetUserDetails = void 0;
const types_1 = require("../types");
const connection_1 = require("../../../services/network/connection");
const logger_1 = require("../../../services/log/logger");
const types_2 = require("../../../services/types");
const appInformationService_1 = require("../../../services/appInformation/appInformationService");
const centralRemoteConfiguration_1 = require("../../../services/configuration/remote/centralRemoteConfiguration");
const common_1 = require("../../../services/version/common");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
class CentralGetUserDetails {
    async getUserDetails(sessionData) {
        let result = {
            username: "",
            email: "",
            brazeUserId: "",
            gdprFunctionalConsent: false,
            consentType: types_1.eConsentType.fullOptOut,
            numberOfMasteringTokens: 0,
            hasWscSubscription: false,
            numberOfWscCredits: 0
        };
        let request = {
            SessionToken: sessionData.timeToken,
            UserGuid: sessionData.userGuid,
            ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version),
            AppCode: centralSettings_1.centralSettings.appCode
        };
        try {
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.getUserDetailsUri, request);
            if (!response.Error) {
                result = {
                    username: response.UserName || "",
                    email: response.Email || "",
                    brazeUserId: response.BrazeUserID,
                    brazeSdkAuthenticationToken: response.BrazeSdkAuthenticationToken,
                    gdprFunctionalConsent: !!response.GdprFunctionalConsent,
                    consentType: response.ConsentStatusID || types_1.eConsentType.privacyApproved,
                    numberOfMasteringTokens: response.NumberOfMasteringTokens,
                    hasWscSubscription: response.HasWscSubscription,
                    numberOfWscCredits: response.NumberOfWscCredits,
                    wscPlanName: response.WscPlanName,
                    wscPlanExpirationDate: response.WscPlanExpirationDate,
                };
            }
            else {
                if (response.Error?.ErrorDescription) {
                    logger_1.logger.warn("CentralGetUserDetails::loadUserDetails server responded with an error", response.Error?.ErrorDescription);
                }
                else {
                    logger_1.logger.warn("CentralGetUserDetails::loadUserDetails server responded with an error", response.Error?.ErrorCode ?? "N/A");
                }
            }
        }
        catch (e) {
            logger_1.logger.error("CentralGetUserDetails::loadUserDetails failed", types_2.CentralError.parse(e));
        }
        logger_1.logger.info("CentralGetUserDetails::loadUserDetails completed successfully");
        return result;
    }
    async updateUserDetails(sessionData, newUserDetails) {
        let request = {
            SessionToken: sessionData.timeToken,
            UserGuid: sessionData.userGuid,
            ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version),
            AppCode: centralSettings_1.centralSettings.appCode,
            ConsentStatusID: newUserDetails.consentType ?? types_1.eConsentType.privacyApproved
        };
        await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.updateUserConsentUri, request);
    }
}
exports.CentralGetUserDetails = CentralGetUserDetails;
