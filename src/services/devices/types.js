"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eDeviceStatus = exports.eDeviceType = void 0;
var eDeviceType;
(function (eDeviceType) {
    eDeviceType[eDeviceType["cloud"] = 0] = "cloud";
    eDeviceType[eDeviceType["computer"] = 1] = "computer";
    eDeviceType[eDeviceType["external"] = 2] = "external";
    eDeviceType[eDeviceType["unknown"] = 3] = "unknown";
})(eDeviceType || (exports.eDeviceType = eDeviceType = {}));
var eDeviceStatus;
(function (eDeviceStatus) {
    eDeviceStatus[eDeviceStatus["normal"] = 0] = "normal";
    eDeviceStatus[eDeviceStatus["readonly"] = 1] = "readonly";
    eDeviceStatus[eDeviceStatus["unsupportedForActivation"] = 2] = "unsupportedForActivation";
})(eDeviceStatus || (exports.eDeviceStatus = eDeviceStatus = {}));
