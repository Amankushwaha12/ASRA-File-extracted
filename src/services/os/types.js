"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eOSArchitecture = exports.eOSType = void 0;
var eOSType;
(function (eOSType) {
    eOSType[eOSType["windows"] = 1] = "windows";
    eOSType[eOSType["mac"] = 2] = "mac";
})(eOSType || (exports.eOSType = eOSType = {}));
var eOSArchitecture;
(function (eOSArchitecture) {
    eOSArchitecture[eOSArchitecture["x64"] = 0] = "x64";
    eOSArchitecture[eOSArchitecture["x86"] = 1] = "x86";
})(eOSArchitecture || (exports.eOSArchitecture = eOSArchitecture = {}));
