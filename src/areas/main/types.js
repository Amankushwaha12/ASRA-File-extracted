"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eExternalRequestMode = exports.SELECT_UPDATES_AVAILABLE = exports.eMainViewType = void 0;
var eMainViewType;
(function (eMainViewType) {
    eMainViewType["products"] = "products";
    eMainViewType["offline"] = "offline";
    eMainViewType["licenses"] = "licenses";
    eMainViewType["settings"] = "settings";
    eMainViewType["support"] = "support";
    eMainViewType["failover"] = "failover";
    eMainViewType["subscription"] = "subscription";
    eMainViewType["studioVerse"] = "studioVerse";
    eMainViewType["whatsNew"] = "whatsNew";
    eMainViewType["illugen"] = "illugen";
    eMainViewType["onlineMastering"] = "onlineMastering";
})(eMainViewType || (exports.eMainViewType = eMainViewType = {}));
exports.SELECT_UPDATES_AVAILABLE = "updates";
var eExternalRequestMode;
(function (eExternalRequestMode) {
    eExternalRequestMode[eExternalRequestMode["none"] = 0] = "none";
    eExternalRequestMode[eExternalRequestMode["subscription"] = 1] = "subscription";
    eExternalRequestMode[eExternalRequestMode["install"] = 4] = "install";
    eExternalRequestMode[eExternalRequestMode["activate"] = 8] = "activate";
    eExternalRequestMode[eExternalRequestMode["nonSbs"] = 16] = "nonSbs";
})(eExternalRequestMode || (exports.eExternalRequestMode = eExternalRequestMode = {}));
