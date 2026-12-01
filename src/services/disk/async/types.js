"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eProgressCancelReason = exports.eProgressStatus = exports.eProgressWhoIsCallingForCancel = exports.eProgressCanBeCancelled = void 0;
var eProgressCanBeCancelled;
(function (eProgressCanBeCancelled) {
    eProgressCanBeCancelled[eProgressCanBeCancelled["yes"] = 0] = "yes";
    eProgressCanBeCancelled[eProgressCanBeCancelled["no"] = 1] = "no";
})(eProgressCanBeCancelled || (exports.eProgressCanBeCancelled = eProgressCanBeCancelled = {}));
var eProgressWhoIsCallingForCancel;
(function (eProgressWhoIsCallingForCancel) {
    eProgressWhoIsCallingForCancel[eProgressWhoIsCallingForCancel["none"] = 0] = "none";
    eProgressWhoIsCallingForCancel[eProgressWhoIsCallingForCancel["progress"] = 1] = "progress";
    eProgressWhoIsCallingForCancel[eProgressWhoIsCallingForCancel["window"] = 2] = "window";
})(eProgressWhoIsCallingForCancel || (exports.eProgressWhoIsCallingForCancel = eProgressWhoIsCallingForCancel = {}));
var eProgressStatus;
(function (eProgressStatus) {
    eProgressStatus[eProgressStatus["pending"] = 0] = "pending";
    eProgressStatus[eProgressStatus["syncing"] = 1] = "syncing";
    eProgressStatus[eProgressStatus["running"] = 2] = "running";
    eProgressStatus[eProgressStatus["success"] = 3] = "success";
    eProgressStatus[eProgressStatus["fail"] = 4] = "fail";
    eProgressStatus[eProgressStatus["cancelled"] = 5] = "cancelled";
})(eProgressStatus || (exports.eProgressStatus = eProgressStatus = {}));
var eProgressCancelReason;
(function (eProgressCancelReason) {
    eProgressCancelReason[eProgressCancelReason["eNone"] = 0] = "eNone";
    eProgressCancelReason[eProgressCancelReason["eAbortedByUser"] = 1] = "eAbortedByUser";
    eProgressCancelReason[eProgressCancelReason["eNoNetwork"] = 2] = "eNoNetwork";
})(eProgressCancelReason || (exports.eProgressCancelReason = eProgressCancelReason = {}));
