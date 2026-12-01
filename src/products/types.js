"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eUpdateEligibility = exports.eAvailability = exports.eButtonGroupType = exports.eProductSource = void 0;
var eProductSource;
(function (eProductSource) {
    eProductSource[eProductSource["psUnknown"] = 0] = "psUnknown";
    eProductSource[eProductSource["psServer"] = 1] = "psServer";
    eProductSource[eProductSource["psLocal"] = 2] = "psLocal";
})(eProductSource || (exports.eProductSource = eProductSource = {}));
var eButtonGroupType;
(function (eButtonGroupType) {
    eButtonGroupType[eButtonGroupType["unset"] = 0] = "unset";
    eButtonGroupType[eButtonGroupType["option"] = 1] = "option";
    eButtonGroupType[eButtonGroupType["press"] = 2] = "press";
})(eButtonGroupType || (exports.eButtonGroupType = eButtonGroupType = {}));
var eAvailability;
(function (eAvailability) {
    eAvailability[eAvailability["internal"] = 0] = "internal";
    eAvailability[eAvailability["auxiliary"] = 1] = "auxiliary";
    eAvailability[eAvailability["external"] = 2] = "external";
})(eAvailability || (exports.eAvailability = eAvailability = {}));
var eUpdateEligibility;
(function (eUpdateEligibility) {
    eUpdateEligibility[eUpdateEligibility["eligible"] = 0] = "eligible";
    eUpdateEligibility[eUpdateEligibility["notCovered"] = 2] = "notCovered";
    eUpdateEligibility[eUpdateEligibility["disabled"] = 1] = "disabled";
    eUpdateEligibility[eUpdateEligibility["hasLatest"] = 7] = "hasLatest";
})(eUpdateEligibility || (exports.eUpdateEligibility = eUpdateEligibility = {}));
