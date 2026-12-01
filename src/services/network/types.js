"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eOnlineStatus = void 0;
var eOnlineStatus;
(function (eOnlineStatus) {
    eOnlineStatus[eOnlineStatus["online"] = 0] = "online";
    eOnlineStatus[eOnlineStatus["slowConnection"] = 1] = "slowConnection";
    eOnlineStatus[eOnlineStatus["noNetwork"] = 2] = "noNetwork";
})(eOnlineStatus || (exports.eOnlineStatus = eOnlineStatus = {}));
