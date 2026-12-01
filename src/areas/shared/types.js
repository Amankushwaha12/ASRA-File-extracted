"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eUtmContent = exports.NETWORK_STATUS_ALL = exports.NETWORK_STATUS_ONLINE = exports.eSortDirection = void 0;
const types_1 = require("../../services/network/types");
var eSortDirection;
(function (eSortDirection) {
    eSortDirection[eSortDirection["asc"] = 0] = "asc";
    eSortDirection[eSortDirection["desc"] = 1] = "desc";
})(eSortDirection || (exports.eSortDirection = eSortDirection = {}));
exports.NETWORK_STATUS_ONLINE = [types_1.eOnlineStatus.online, types_1.eOnlineStatus.slowConnection];
exports.NETWORK_STATUS_ALL = [types_1.eOnlineStatus.online, types_1.eOnlineStatus.slowConnection, types_1.eOnlineStatus.noNetwork];
var eUtmContent;
(function (eUtmContent) {
    eUtmContent[eUtmContent["myProducts"] = 0] = "myProducts";
    eUtmContent[eUtmContent["licenses"] = 1] = "licenses";
})(eUtmContent || (exports.eUtmContent = eUtmContent = {}));
