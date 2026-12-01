"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getDefaultTargetPathValidation = exports.getDefaultTargetPath = exports.sortInstallers = void 0;
const types_1 = require("./types");
const types_2 = require("../../shared/types");
const devicesService_1 = require("../../../services/devices/devicesService");
const osService_1 = require("../../../services/os/osService");
const translation_1 = require("../../../services/translation/translation");
function sortInstallers(offlineInstallers, offlineInstallerFilter) {
    let direction = offlineInstallerFilter.sorting.direction === types_2.eSortDirection.asc ? 1 : -1;
    let compareFunc;
    switch (offlineInstallerFilter.sorting.sortType) {
        case types_1.eOfflineInstallerSortType.name:
            compareFunc = (a, b) => devicesService_1.devicesService.getDeviceNickname(a.installer.device)
                .localeCompare(devicesService_1.devicesService.getDeviceNickname(b.installer.device)) * direction;
            break;
        case types_1.eOfflineInstallerSortType.products:
            compareFunc = (a, b) => (a.totalProducts - b.totalProducts) * direction;
            break;
        case types_1.eOfflineInstallerSortType.path:
        default:
            compareFunc = (a, b) => (a.installer.folder.localeCompare(b.installer.folder)) * direction;
            break;
    }
    return offlineInstallers.sort(compareFunc);
}
exports.sortInstallers = sortInstallers;
function getDefaultTargetPath() {
    return osService_1.osService.desktopPath;
}
exports.getDefaultTargetPath = getDefaultTargetPath;
function getDefaultTargetPathValidation() {
    let path = getDefaultTargetPath();
    if (!osService_1.osService.existsSync(path) && !osService_1.osService.makePathSync(path)) {
        return {
            value: path,
            message: translation_1.translation.OFFLINE_INSTALLER__PLEASE_SELECT_ANOTHER_PATH,
            isValid: false
        };
    }
    return {
        value: path,
        message: "",
        isValid: true
    };
}
exports.getDefaultTargetPathValidation = getDefaultTargetPathValidation;
