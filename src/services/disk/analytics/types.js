"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BRAZE_EVENT_SOURCE = exports.eBrazeEvents = exports.eAnalyticsEvents = void 0;
var eAnalyticsEvents;
(function (eAnalyticsEvents) {
    eAnalyticsEvents["search"] = "Search";
    eAnalyticsEvents["navigate"] = "Navigate";
    eAnalyticsEvents["onStorePageClick"] = "OnlineStorePageClick";
    eAnalyticsEvents["selectionChanged"] = "SelectionChanged";
    eAnalyticsEvents["onlineInstall"] = "OnlineInstall";
    eAnalyticsEvents["installAndActivate"] = "InstallAndActivate";
    eAnalyticsEvents["moveLicenses"] = "MoveLicenses";
    eAnalyticsEvents["paymentPopupView"] = "PaymentPopupView";
    eAnalyticsEvents["paymentPopupClick"] = "PaymentPopupClick";
    eAnalyticsEvents["changePaymentMethodClick"] = "ChangePaymentMethodClick";
})(eAnalyticsEvents || (exports.eAnalyticsEvents = eAnalyticsEvents = {}));
var eBrazeEvents;
(function (eBrazeEvents) {
    eBrazeEvents["licenseActivated"] = "license_activated";
    eBrazeEvents["licenseDeactivated"] = "license_deactivated";
})(eBrazeEvents || (exports.eBrazeEvents = eBrazeEvents = {}));
exports.BRAZE_EVENT_SOURCE = "central";
