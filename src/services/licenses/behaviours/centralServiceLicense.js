"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CentralServiceLicense = void 0;
const connection_1 = require("../../network/connection");
const appInformationService_1 = require("../../appInformation/appInformationService");
const devicesService_1 = require("../../devices/devicesService");
const translation_1 = require("../../translation/translation");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const common_1 = require("../../version/common");
const utils_1 = require("../../utils");
class CentralServiceLicense {
    async moveLicenses(sessionData, licenses, targetDevice) {
        let moveLicensesRequest = {
            TimeToken: sessionData.timeToken,
            UserGuid: sessionData.userGuid,
            ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version),
            DeviceID: targetDevice.id,
            DeviceTypeID: targetDevice.type,
            DeviceNickName: devicesService_1.devicesService.getDeviceNickname(targetDevice),
            Licenses: licenses.map(license => ({ LicenseID: license.id, DeviceID: license.deviceID })),
            IsMovingSticky: true
        };
        let started = new Date();
        let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.moveLicensesUri, moveLicensesRequest);
        return {
            success: !!response.IsSuccess,
            title: !!response.IsSuccess ? translation_1.translation.DEVICES__MOVE_LICENSES_SUCCEEDED_MESSAGE : (response.Exception?.Message ?? []).join('\n') ?? translation_1.translation.DEVICES__MOVE_LICENSES_FAILED_MESSAGE,
            description: response.Exception?.Type ?? "",
            duration: (0, utils_1.getElapsedTime)(started)
        };
    }
    async recoverLicenses(sessionData, licenses, targetDevice) {
        let moveLicensesRequest = {
            TimeToken: sessionData.timeToken,
            UserGuid: sessionData.userGuid,
            ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version),
            DeviceID: targetDevice.id,
            DeviceTypeID: targetDevice.type,
            DeviceNickName: devicesService_1.devicesService.getDeviceNickname(targetDevice),
            Licenses: licenses.map(license => ({ LicenseID: license.id, DeviceID: license.deviceID }))
        };
        let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.recoverLicensesUri, moveLicensesRequest);
        let started = new Date();
        return {
            success: !!response.IsSuccess,
            title: !!response.IsSuccess ? translation_1.translation.DEVICES__RECOVER_LICENSES_SUCCEEDED_MESSAGE : translation_1.translation.DEVICES__RECOVER_LICENSES_FAILED_MESSAGE,
            description: response.Exception?.Type ?? "",
            duration: (0, utils_1.getElapsedTime)(started)
        };
    }
}
exports.CentralServiceLicense = CentralServiceLicense;
