"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eUninstallOrigin = exports.eRemoteAction = exports.eExternalProcessRequestStatus = exports.eGetProductsTypes = exports.eTokenBaseLoginProgress = void 0;
var eTokenBaseLoginProgress;
(function (eTokenBaseLoginProgress) {
    eTokenBaseLoginProgress[eTokenBaseLoginProgress["pending"] = 0] = "pending";
    eTokenBaseLoginProgress[eTokenBaseLoginProgress["tokenReceived"] = 1] = "tokenReceived";
    eTokenBaseLoginProgress[eTokenBaseLoginProgress["tokenVerified"] = 2] = "tokenVerified";
    eTokenBaseLoginProgress[eTokenBaseLoginProgress["completed"] = 3] = "completed";
    eTokenBaseLoginProgress[eTokenBaseLoginProgress["failed"] = 4] = "failed";
})(eTokenBaseLoginProgress || (exports.eTokenBaseLoginProgress = eTokenBaseLoginProgress = {}));
var eGetProductsTypes;
(function (eGetProductsTypes) {
    eGetProductsTypes[eGetProductsTypes["full"] = 0] = "full";
    eGetProductsTypes[eGetProductsTypes["licenses"] = 1] = "licenses";
    eGetProductsTypes[eGetProductsTypes["binaries"] = 2] = "binaries";
    eGetProductsTypes[eGetProductsTypes["installables"] = 4] = "installables";
})(eGetProductsTypes || (exports.eGetProductsTypes = eGetProductsTypes = {}));
var eExternalProcessRequestStatus;
(function (eExternalProcessRequestStatus) {
    eExternalProcessRequestStatus[eExternalProcessRequestStatus["success"] = 0] = "success";
    eExternalProcessRequestStatus[eExternalProcessRequestStatus["loginFailed"] = 1] = "loginFailed";
    eExternalProcessRequestStatus[eExternalProcessRequestStatus["refreshFailed"] = 2] = "refreshFailed";
    eExternalProcessRequestStatus[eExternalProcessRequestStatus["invalidRequest"] = 3] = "invalidRequest";
    eExternalProcessRequestStatus[eExternalProcessRequestStatus["linkExpired"] = 4] = "linkExpired";
    eExternalProcessRequestStatus[eExternalProcessRequestStatus["anotherProcessRunning"] = 5] = "anotherProcessRunning";
})(eExternalProcessRequestStatus || (exports.eExternalProcessRequestStatus = eExternalProcessRequestStatus = {}));
var eRemoteAction;
(function (eRemoteAction) {
    eRemoteAction["install"] = "install";
    eRemoteAction["moveLicenses"] = "moveLicenses";
    eRemoteAction["diagnose"] = "diagnose";
})(eRemoteAction || (exports.eRemoteAction = eRemoteAction = {}));
var eUninstallOrigin;
(function (eUninstallOrigin) {
    eUninstallOrigin[eUninstallOrigin["unspecified"] = 0] = "unspecified";
    eUninstallOrigin[eUninstallOrigin["onlineProducts"] = 1] = "onlineProducts";
    eUninstallOrigin[eUninstallOrigin["settings"] = 2] = "settings";
})(eUninstallOrigin || (exports.eUninstallOrigin = eUninstallOrigin = {}));
