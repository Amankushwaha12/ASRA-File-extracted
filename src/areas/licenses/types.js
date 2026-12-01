"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eDeviceActionType = exports.eDeviceGroupTypes = exports.eDeviceViewSortType = void 0;
var eDeviceViewSortType;
(function (eDeviceViewSortType) {
    eDeviceViewSortType[eDeviceViewSortType["name"] = 0] = "name";
    eDeviceViewSortType[eDeviceViewSortType["status"] = 1] = "status";
    eDeviceViewSortType[eDeviceViewSortType["licenseCount"] = 2] = "licenseCount";
    eDeviceViewSortType[eDeviceViewSortType["licenseWarranty"] = 3] = "licenseWarranty";
})(eDeviceViewSortType || (exports.eDeviceViewSortType = eDeviceViewSortType = {}));
var eDeviceGroupTypes;
(function (eDeviceGroupTypes) {
    eDeviceGroupTypes["cloud"] = "cloud";
    eDeviceGroupTypes["connected"] = "connected";
    eDeviceGroupTypes["disconnected"] = "disconnected";
})(eDeviceGroupTypes || (exports.eDeviceGroupTypes = eDeviceGroupTypes = {}));
var eDeviceActionType;
(function (eDeviceActionType) {
    eDeviceActionType[eDeviceActionType["none"] = 0] = "none";
    eDeviceActionType[eDeviceActionType["activate"] = 1] = "activate";
    eDeviceActionType[eDeviceActionType["recover"] = 2] = "recover";
    eDeviceActionType[eDeviceActionType["deactivate"] = 2] = "deactivate";
})(eDeviceActionType || (exports.eDeviceActionType = eDeviceActionType = {}));
