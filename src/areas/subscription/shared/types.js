"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eUpdateType = void 0;
var eUpdateType;
(function (eUpdateType) {
    eUpdateType[eUpdateType["none"] = 0] = "none";
    eUpdateType[eUpdateType["binary"] = 1] = "binary";
    eUpdateType[eUpdateType["newContent"] = 2] = "newContent";
    eUpdateType[eUpdateType["both"] = 3] = "both";
    eUpdateType[eUpdateType["newVersion"] = 4] = "newVersion";
})(eUpdateType || (exports.eUpdateType = eUpdateType = {}));
