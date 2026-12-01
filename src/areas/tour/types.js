"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eTourNavigation = exports.eTourMenuCondition = exports.eTourStepCondition = exports.eTourStepAction = exports.eTourStepPositionType = exports.eDrawerActionPhase = exports.eTourCondition = void 0;
var eTourCondition;
(function (eTourCondition) {
    eTourCondition["always"] = "always";
    eTourCondition["loggedIn"] = "loggedIn";
    eTourCondition["offline"] = "offline";
    eTourCondition["newUser"] = "newUser";
    eTourCondition["noSubscription"] = "noSubscription";
    eTourCondition["lowTier"] = "lowTier";
    eTourCondition["highTier"] = "highTier";
    eTourCondition["hasNotActivated"] = "hasNotActivated";
    eTourCondition["hasActivated"] = "hasActivated";
    eTourCondition["hasDisconnected"] = "hasDisconnected";
    eTourCondition["hasInstalled"] = "hasInstalled";
})(eTourCondition || (exports.eTourCondition = eTourCondition = {}));
var eDrawerActionPhase;
(function (eDrawerActionPhase) {
    eDrawerActionPhase["eNone"] = "none";
    eDrawerActionPhase["eAction"] = "userAction";
    eDrawerActionPhase["eWarning"] = "warning";
    eDrawerActionPhase["eInProcess"] = "inProcess";
    eDrawerActionPhase["eComplete"] = "complete";
})(eDrawerActionPhase || (exports.eDrawerActionPhase = eDrawerActionPhase = {}));
var eTourStepPositionType;
(function (eTourStepPositionType) {
    eTourStepPositionType["left"] = "left";
    eTourStepPositionType["top"] = "top";
    eTourStepPositionType["right"] = "right";
    eTourStepPositionType["bottom"] = "bottom";
    eTourStepPositionType["center"] = "center";
})(eTourStepPositionType || (exports.eTourStepPositionType = eTourStepPositionType = {}));
var eTourStepAction;
(function (eTourStepAction) {
    eTourStepAction["click"] = "click";
    eTourStepAction["scrollIntoView"] = "scrollIntoView";
    eTourStepAction["scrollToTop"] = "scrollToTop";
    eTourStepAction["setValue"] = "setValue";
    eTourStepAction["focus"] = "focus";
    eTourStepAction["blur"] = "blur";
})(eTourStepAction || (exports.eTourStepAction = eTourStepAction = {}));
var eTourStepCondition;
(function (eTourStepCondition) {
    eTourStepCondition["presence"] = "presence";
    eTourStepCondition["absence"] = "absence";
})(eTourStepCondition || (exports.eTourStepCondition = eTourStepCondition = {}));
var eTourMenuCondition;
(function (eTourMenuCondition) {
    eTourMenuCondition["eExternalDrive"] = "ExternalDrive";
    eTourMenuCondition["eNoExternalDrive"] = "NoExternalDrive";
})(eTourMenuCondition || (exports.eTourMenuCondition = eTourMenuCondition = {}));
var eTourNavigation;
(function (eTourNavigation) {
    eTourNavigation[eTourNavigation["forward"] = 0] = "forward";
    eTourNavigation[eTourNavigation["backward"] = 1] = "backward";
    eTourNavigation[eTourNavigation["stop"] = 2] = "stop";
})(eTourNavigation || (exports.eTourNavigation = eTourNavigation = {}));
