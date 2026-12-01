"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eCommandLineSwitchType = exports.eCommandLineSwitch = void 0;
var eCommandLineSwitch;
(function (eCommandLineSwitch) {
    eCommandLineSwitch["noAutoupdate"] = "noAutoupdate";
    eCommandLineSwitch["noStartupValidations"] = "noStartupValidations";
    eCommandLineSwitch["noLoginChallenge"] = "noLoginChallenge";
    eCommandLineSwitch["customRepositories"] = "customRepositories";
    eCommandLineSwitch["diagnosis"] = "diagnosis";
})(eCommandLineSwitch || (exports.eCommandLineSwitch = eCommandLineSwitch = {}));
var eCommandLineSwitchType;
(function (eCommandLineSwitchType) {
    eCommandLineSwitchType[eCommandLineSwitchType["flag"] = 0] = "flag";
    eCommandLineSwitchType[eCommandLineSwitchType["value"] = 1] = "value";
})(eCommandLineSwitchType || (exports.eCommandLineSwitchType = eCommandLineSwitchType = {}));
