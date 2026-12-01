"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDeviceDisplayName = exports.hasDuplicatedLicense = exports.DEVICE_TYPE_NAMES_HELPER = exports.DEVICE_GROUP_NAMES_HELPER = exports.DEFAULT_DEVICES_VIEW_FILTER = void 0;
const types_1 = require("./types");
const types_2 = require("../shared/types");
const translation_1 = require("../../services/translation/translation");
const common_1 = require("../../services/version/common");
const common_2 = require("../shared/common");
const types_3 = require("../../services/devices/types");
const logger_1 = require("../../services/log/logger");
const common_3 = require("../../session/common");
const devicesService_1 = require("../../services/devices/devicesService");
const session_1 = require("../../session/session");
exports.DEFAULT_DEVICES_VIEW_FILTER = {
    group: types_1.eDeviceGroupTypes.connected,
    sorting: {
        sortType: types_1.eDeviceViewSortType.name,
        direction: types_2.eSortDirection.asc
    },
    versionOrApplication: {
        [types_1.eDeviceGroupTypes.cloud]: (0, common_2.GetEmptyProductFilter)(),
        [types_1.eDeviceGroupTypes.connected]: (0, common_2.GetEmptyProductFilter)(),
        [types_1.eDeviceGroupTypes.disconnected]: (0, common_2.GetEmptyProductFilter)()
    },
    showMainLicenses: true,
    showSecondLicenses: true
};
exports.DEVICE_GROUP_NAMES_HELPER = {
    get connected() {
        return translation_1.translation.DEVICES__LIST_TITLE__CONNECTED_DEVICES;
    },
    get disconnected() {
        return translation_1.translation.DEVICES__LIST_TITLE__DISCONNECTED_DEVICES;
    },
    get cloud() {
        return translation_1.translation.DEVICES__LIST_TITLE__MY_LICENSE_ACCOUNT;
    }
};
exports.DEVICE_TYPE_NAMES_HELPER = {
    get [types_3.eDeviceType.computer]() {
        return translation_1.translation.DEVICES__ICON_COMPUTER_TITLE__ACCESSIBILITY;
    },
    get [types_3.eDeviceType.cloud]() {
        return translation_1.translation.DEVICES__ICON_CLOUD_TITLE__ACCESSIBILITY;
    },
    get [types_3.eDeviceType.external]() {
        return translation_1.translation.DEVICES__ICON_EXTERNAL_TITLE__ACCESSIBILITY;
    },
    get [types_3.eDeviceType.unknown]() {
        return "";
    }
};
function hasDuplicatedLicense(selectedLicenses, activatedLicenses) {
    let maxActivatedVersionPerTypelessProductID = new Map();
    for (let license of activatedLicenses) {
        let typeLessProductID = license.product.keys.typeLessProductID;
        if (!typeLessProductID) {
            logger_1.logger.warn(`hasDuplicatedLicense missing typeLessProductID for [${license.product.name}] (${license.product.repositoryKey})`);
            continue;
        }
        if (!maxActivatedVersionPerTypelessProductID.has(typeLessProductID) ||
            ((0, common_1.compareVersions)(license.version, maxActivatedVersionPerTypelessProductID.get(typeLessProductID)) > 0)) {
            maxActivatedVersionPerTypelessProductID.set(typeLessProductID, license.version);
        }
    }
    for (let license of selectedLicenses) {
        let typeLessProductID = license.product.keys.typeLessProductID;
        if (!typeLessProductID) {
            logger_1.logger.warn(`hasDuplicatedLicense missing typeLessProductID for [${license.product.name}] (${license.product.repositoryKey})`);
            continue;
        }
        if (maxActivatedVersionPerTypelessProductID.has(typeLessProductID)) {
            if ((0, common_1.compareVersions)(license.version, maxActivatedVersionPerTypelessProductID.get(typeLessProductID)) <= 0) {
                return true;
            }
        }
        maxActivatedVersionPerTypelessProductID.set(typeLessProductID, license.version);
    }
    return false;
}
exports.hasDuplicatedLicense = hasDuplicatedLicense;
function getDeviceDisplayName(device) {
    let isCloud = device.id === common_3.CLOUD_DEVICE.id;
    return !isCloud || !session_1.session.currentlyLoggedIn ? devicesService_1.devicesService.getDeviceNickname(device) : session_1.session.currentUserName;
}
exports.getDeviceDisplayName = getDeviceDisplayName;
