"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eSubscriptionTier = void 0;
const types_1 = require("../../os/types");
var eSubscriptionTier;
(function (eSubscriptionTier) {
    eSubscriptionTier[eSubscriptionTier["none"] = 0] = "none";
    eSubscriptionTier[eSubscriptionTier["partial"] = 1] = "partial";
    eSubscriptionTier[eSubscriptionTier["full"] = 2] = "full";
    eSubscriptionTier[eSubscriptionTier["singleBundle"] = 3] = "singleBundle";
    eSubscriptionTier[eSubscriptionTier["singlePlugin"] = 4] = "singlePlugin";
})(eSubscriptionTier || (exports.eSubscriptionTier = eSubscriptionTier = {}));
