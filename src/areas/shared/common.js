"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDeviceIconName = exports.eAutoClosing = exports.isInViewport = exports.GetEmptyProductFilter = exports.isFocusable = exports.NON_FOCUSABLE = exports.FOCUSABLE = exports.compareDownloadSizes = exports.toDownloadSizeString = exports.toPrecisionStr = exports.gigabyteAsString = exports.getLicenseTypeAsString = exports.licenseExpirationDateToLabel = exports.getLicenseExpirationDateAsString = exports.getLicenseAlertType = exports.eExpirationAlert = exports.FOCUS_MS = exports.TAB_INDEX_AUTO = exports.TAB_INDEX_IGNORE = void 0;
const common_1 = require("../../products/common");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const translation_1 = require("../../services/translation/translation");
const utils_1 = require("../../services/utils");
const types_1 = require("../../services/devices/types");
exports.TAB_INDEX_IGNORE = -1;
exports.TAB_INDEX_AUTO = 0;
exports.FOCUS_MS = 100;
var eExpirationAlert;
(function (eExpirationAlert) {
    eExpirationAlert[eExpirationAlert["none"] = 0] = "none";
    eExpirationAlert[eExpirationAlert["calendar"] = 1] = "calendar";
    eExpirationAlert[eExpirationAlert["message"] = 2] = "message";
    eExpirationAlert[eExpirationAlert["both"] = 4] = "both";
})(eExpirationAlert || (exports.eExpirationAlert = eExpirationAlert = {}));
function getLicenseAlertType(licenseType) {
    let showMessage = /^TLN|Demo|Rental/i.test(licenseType) ? eExpirationAlert.message : eExpirationAlert.none;
    let showCalendar = /^TLN|Demo|Subscription/i.test(licenseType) ? eExpirationAlert.calendar : eExpirationAlert.none;
    return showMessage + showCalendar;
}
exports.getLicenseAlertType = getLicenseAlertType;
function getLicenseExpirationDateAsString(expiration) {
    return (!expiration || expiration.getTime() === common_1.NEVER_EXPIRED_DATE.getTime()) ? "" :
        (0, utils_1.dateFormat)(expiration, centralSettings_1.centralSettings.expirationDateFormat);
}
exports.getLicenseExpirationDateAsString = getLicenseExpirationDateAsString;
function licenseExpirationDateToLabel(expiration, autoRenews) {
    let dateAsString = getLicenseExpirationDateAsString(expiration);
    let title = autoRenews ? translation_1.translation.PRODUCTS__RENEWS_ON_TITLE : translation_1.translation.PRODUCTS__EXPIRES_ON_TITLE;
    return !!dateAsString ? `${title} ${dateAsString}` : dateAsString;
}
exports.licenseExpirationDateToLabel = licenseExpirationDateToLabel;
function getLicenseTypeAsString(license) {
    let suffix = license.isFixed ? ` — ${translation_1.translation.GENERAL__FIXED_LICENSE__SUFFIX}` : "";
    let expirationDays = license.expirationDays > 0 && getLicenseAlertType(license.licenseType) & eExpirationAlert.message ? ` ${license.expirationDays.toString()} Days` : "";
    return `${license.licenseType}${expirationDays}${suffix}`;
}
exports.getLicenseTypeAsString = getLicenseTypeAsString;
function gigabyteAsString(value) {
    return (0, utils_1.bytesToString)(value * (1 << 30));
}
exports.gigabyteAsString = gigabyteAsString;
function toPrecisionStr(num, precision) {
    const numStr = num.toString();
    const index = numStr.indexOf('.');
    if (index === -1)
        return num;
    return numStr.substring(0, index + precision + 1);
}
exports.toPrecisionStr = toPrecisionStr;
const MEMORY_SIZE_REGEX = /([0-9.]+)([a-zA-Z]*)/;
const MAX_DISK_FIGURE_DIGITS = 3;
function toDownloadSizeString(figure) {
    let matches = MEMORY_SIZE_REGEX.exec(figure);
    if (!matches) {
        return "";
    }
    let size = parseFloat(matches[1]);
    switch (matches[2].toUpperCase()) {
        case "K":
        case "KB":
            if (size >= 1000) {
                return `${toPrecisionStr(size / (1 << 10), 2)}MB`;
            }
            return `${Math.floor(size)}KB`;
        case "M":
        case "MB":
            if (size >= 1000) {
                return `${toPrecisionStr(size / (1 << 10), 2)}GB`;
            }
            return `${Math.floor(size)}MB`;
        case "G":
        case "GB":
            if (matches[1].length > MAX_DISK_FIGURE_DIGITS + 1) {
                const precision = MAX_DISK_FIGURE_DIGITS - matches[1].indexOf('.');
                return `${precision > 0 ? toPrecisionStr(size, precision) : Math.round(size)}GB`;
            }
            return `${size}GB`;
        default:
            return `${toPrecisionStr(size / (1 << 10), 2)}KB`;
    }
}
exports.toDownloadSizeString = toDownloadSizeString;
function compareDownloadSizes(size1, size2) {
    let matches1 = MEMORY_SIZE_REGEX.exec(size1);
    let matches2 = MEMORY_SIZE_REGEX.exec(size2);
    if (!matches1 || !matches2) {
        return null;
    }
    let amount1 = parseFloat(matches1[1]);
    let amount2 = parseFloat(matches2[1]);
    let unit1 = matches1[2];
    let unit2 = matches2[2];
    if (unit1 === unit2) {
        if (amount1 > amount2)
            return 1;
        else if (amount1 < amount2)
            return -1;
        else
            return 0;
    }
    return null;
}
exports.compareDownloadSizes = compareDownloadSizes;
exports.FOCUSABLE = {
    tabIndex: exports.TAB_INDEX_AUTO
};
exports.NON_FOCUSABLE = {
    tabIndex: exports.TAB_INDEX_IGNORE
};
function isFocusable(option) {
    return !option ? exports.TAB_INDEX_IGNORE : exports.TAB_INDEX_AUTO;
}
exports.isFocusable = isFocusable;
function GetEmptyProductFilter() {
    return {
        showPlugins: [],
        showPluginSubscriptions: false,
        showApplicationSubscriptions: false,
        showSoundGridApplications: false,
        showUpdates: false,
        showMainLicenses: true,
        showSecondLicenses: true
    };
}
exports.GetEmptyProductFilter = GetEmptyProductFilter;
function isInViewport(el) {
    const rect = el.getBoundingClientRect();
    return rect.top !== 0 ||
        rect.left !== 0 ||
        rect.bottom !== 0 ||
        rect.right !== 0 ||
        rect.x !== 0 || rect.y !== 0;
}
exports.isInViewport = isInViewport;
var eAutoClosing;
(function (eAutoClosing) {
    eAutoClosing[eAutoClosing["none"] = 0] = "none";
    eAutoClosing[eAutoClosing["all"] = 1] = "all";
    eAutoClosing[eAutoClosing["success"] = 2] = "success";
})(eAutoClosing || (exports.eAutoClosing = eAutoClosing = {}));
function getDeviceIconName(deviceType, disabled, isCircle) {
    let result;
    let enableOrDisable = disabled ? "disable" : "enable";
    let circle = isCircle ? "-circle" : "";
    switch (deviceType) {
        case types_1.eDeviceType.computer:
            result = `devices/comp-${enableOrDisable}${circle}.svg`;
            break;
        case types_1.eDeviceType.external:
            result = `devices/usb-${enableOrDisable}${circle}.svg`;
            break;
        case types_1.eDeviceType.cloud:
        default:
            result = `devices/cloud-${enableOrDisable}${circle}.svg`;
    }
    return result;
}
exports.getDeviceIconName = getDeviceIconName;
