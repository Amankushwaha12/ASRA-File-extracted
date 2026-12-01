"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eInitializationValidationResult = void 0;
var eInitializationValidationResult;
(function (eInitializationValidationResult) {
    eInitializationValidationResult[eInitializationValidationResult["success"] = 0] = "success";
    eInitializationValidationResult[eInitializationValidationResult["failedSilent"] = 1] = "failedSilent";
    eInitializationValidationResult[eInitializationValidationResult["failedGeneric"] = 2] = "failedGeneric";
    eInitializationValidationResult[eInitializationValidationResult["failedValidation"] = 3] = "failedValidation";
    eInitializationValidationResult[eInitializationValidationResult["aborted"] = 4] = "aborted";
    eInitializationValidationResult[eInitializationValidationResult["restarting"] = 5] = "restarting";
    eInitializationValidationResult[eInitializationValidationResult["restartRequired"] = 6] = "restartRequired";
})(eInitializationValidationResult || (exports.eInitializationValidationResult = eInitializationValidationResult = {}));
