"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eNotificationAction = exports.eCentralServiceNotificationAction = void 0;
var eCentralServiceNotificationAction;
(function (eCentralServiceNotificationAction) {
    eCentralServiceNotificationAction[eCentralServiceNotificationAction["see"] = 1] = "see";
    eCentralServiceNotificationAction[eCentralServiceNotificationAction["markAsRead"] = 2] = "markAsRead";
    eCentralServiceNotificationAction[eCentralServiceNotificationAction["markAsUnread"] = 3] = "markAsUnread";
    eCentralServiceNotificationAction[eCentralServiceNotificationAction["click"] = 4] = "click";
    eCentralServiceNotificationAction[eCentralServiceNotificationAction["clear"] = 5] = "clear";
})(eCentralServiceNotificationAction || (exports.eCentralServiceNotificationAction = eCentralServiceNotificationAction = {}));
var eNotificationAction;
(function (eNotificationAction) {
    eNotificationAction[eNotificationAction["none"] = 0] = "none";
    eNotificationAction[eNotificationAction["toggleRead"] = 1] = "toggleRead";
    eNotificationAction[eNotificationAction["clear"] = 2] = "clear";
})(eNotificationAction || (exports.eNotificationAction = eNotificationAction = {}));
