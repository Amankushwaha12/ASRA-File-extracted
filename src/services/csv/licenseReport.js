"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.licenseReport = void 0;
const common_1 = require("../../areas/licenses/common");
const common_2 = require("../version/common");
const common_3 = require("../../areas/shared/common");
const translation_1 = require("../translation/translation");
const utils_1 = require("../utils");
const centralSettings_1 = require("../configuration/central/centralSettings");
const dialogService_1 = require("../dialog/dialogService");
const osService_1 = require("../os/osService");
const logger_1 = require("../log/logger");
const types_1 = require("../types");
const common_4 = require("../../session/common");
const openExternal_1 = require("../externalProcess/openExternal");
const devicesService_1 = require("../devices/devicesService");
class LicenseReport {
    async export(deviceCollection, licenses) {
        let path = await dialogService_1.dialogService.saveAs({
            dialogTitle: translation_1.translation.REPORT__SAVE_AS_DIALOG__TITLE,
            defaultName: "My licenses info.csv",
            filters: [
                { name: translation_1.translation.REPORT__LICENSE_FILE__DESCRIPTION, extension: "csv" }
            ]
        });
        if (!path) {
            logger_1.logger.info(`${this.constructor.name}::export cancelled by the user`);
            return;
        }
        try {
            let reportLines = [
                {
                    deviceName: translation_1.translation.REPORT__DEVICE_NAME,
                    deviceType: translation_1.translation.REPORT__DEVICE_TYPE,
                    deviceId: translation_1.translation.REPORT__DEVICE_ID,
                    name: translation_1.translation.REPORT__PRODUCT_NAME,
                    type: translation_1.translation.REPORT__PRODUCT_TYPE,
                    version: translation_1.translation.REPORT__PRODUCT_VERSION,
                    serial: translation_1.translation.REPORT__PRODUCT_SERIAL,
                    expires: translation_1.translation.REPORT__PRODUCT_EXPIRATION,
                    recoverable: translation_1.translation.REPORT__PRODUCT_RECOVERABLE,
                    recoverableFrom: translation_1.translation.REPORT__PRODUCT_RECOVERABLE_FROM
                }
            ];
            for (let license of licenses) {
                if (!license.myLicense) {
                    continue;
                }
                let device = deviceCollection.getDeviceByID(license.deviceID);
                let deviceName = device ? devicesService_1.devicesService.getDeviceNickname(device) : "";
                let deviceType = device ? common_1.DEVICE_TYPE_NAMES_HELPER[device.type] : "";
                let deviceID = license.deviceID;
                if (license.deviceID === common_4.CLOUD_DEVICE.id) {
                    deviceName = translation_1.translation.DEVICES__LIST_TITLE__MY_LICENSE_ACCOUNT;
                    deviceType = translation_1.translation.REPORT__PRODUCT_USER_ACCOUNT;
                    deviceID = "";
                }
                reportLines.push({
                    deviceName: deviceName,
                    deviceType: deviceType,
                    deviceId: deviceID,
                    name: license.product.name,
                    type: license.licenseType,
                    version: (0, common_2.versionMajorMinorFixToString)(license.version),
                    serial: license.serialNumber ?? "",
                    expires: (0, common_3.getLicenseExpirationDateAsString)(license.renewDate ?? license.expiration),
                    recoverable: (license.isRecoverable)
                        ? translation_1.translation.REPORT__PRODUCT_RECOVERABLE_YES
                        : translation_1.translation.REPORT__PRODUCT_RECOVERABLE_NO,
                    recoverableFrom: (!!license.recoverableFrom)
                        ? (0, utils_1.dateFormat)(license.recoverableFrom, centralSettings_1.centralSettings.expirationDateFormat)
                        : ""
                });
            }
            let fileContent = reportLines.map((row) => Object.values(row).map((val) => val.includes(",") ? `"${val}"` : val.toString()).join(",")).join(osService_1.osService.newLineSeparator);
            osService_1.osService.writeFileSync(path, fileContent);
            openExternal_1.openExternal.browse(path);
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::export failed to export ${parsedError.message}`, parsedError.stack);
        }
    }
}
exports.licenseReport = new LicenseReport();
