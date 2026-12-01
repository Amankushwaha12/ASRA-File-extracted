"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eAfterCacheCleanup = exports.eSubscriptionSetupAction = exports.eCustomDialog = exports.eDialogResult = void 0;
var eDialogResult;
(function (eDialogResult) {
    eDialogResult[eDialogResult["ok"] = 0] = "ok";
    eDialogResult[eDialogResult["cancel"] = 1] = "cancel";
    eDialogResult[eDialogResult["error"] = 2] = "error";
})(eDialogResult || (exports.eDialogResult = eDialogResult = {}));
var eCustomDialog;
(function (eCustomDialog) {
    eCustomDialog[eCustomDialog["login"] = 0] = "login";
    eCustomDialog[eCustomDialog["invalidExternalCommand"] = 1] = "invalidExternalCommand";
    eCustomDialog[eCustomDialog["rosettaNotInstalled"] = 2] = "rosettaNotInstalled";
    eCustomDialog[eCustomDialog["subscriptionSetup"] = 3] = "subscriptionSetup";
    eCustomDialog[eCustomDialog["outdatedCentralVersion"] = 4] = "outdatedCentralVersion";
    eCustomDialog[eCustomDialog["unsupportedOS"] = 5] = "unsupportedOS";
    eCustomDialog[eCustomDialog["consent"] = 6] = "consent";
    eCustomDialog[eCustomDialog["updateList"] = 7] = "updateList";
    eCustomDialog[eCustomDialog["getLink"] = 8] = "getLink";
    eCustomDialog[eCustomDialog["atbPromotion"] = 9] = "atbPromotion";
    eCustomDialog[eCustomDialog["lv1Promotion"] = 10] = "lv1Promotion";
    eCustomDialog[eCustomDialog["paymentIssue"] = 11] = "paymentIssue";
})(eCustomDialog || (exports.eCustomDialog = eCustomDialog = {}));
var eSubscriptionSetupAction;
(function (eSubscriptionSetupAction) {
    eSubscriptionSetupAction[eSubscriptionSetupAction["none"] = 0] = "none";
    eSubscriptionSetupAction[eSubscriptionSetupAction["requireActivation"] = 1] = "requireActivation";
    eSubscriptionSetupAction[eSubscriptionSetupAction["requireInstall"] = 2] = "requireInstall";
    eSubscriptionSetupAction[eSubscriptionSetupAction["requireSampleLibraries"] = 4] = "requireSampleLibraries";
    eSubscriptionSetupAction[eSubscriptionSetupAction["all"] = 7] = "all";
})(eSubscriptionSetupAction || (exports.eSubscriptionSetupAction = eSubscriptionSetupAction = {}));
var eAfterCacheCleanup;
(function (eAfterCacheCleanup) {
    eAfterCacheCleanup["exitCentral"] = "exitCentral";
    eAfterCacheCleanup["restartCentral"] = "restartCentral";
})(eAfterCacheCleanup || (exports.eAfterCacheCleanup = eAfterCacheCleanup = {}));
