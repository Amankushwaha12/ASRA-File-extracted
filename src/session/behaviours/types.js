"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eConsentType = void 0;
var eConsentType;
(function (eConsentType) {
    eConsentType[eConsentType["fullOptOut"] = 1] = "fullOptOut";
    eConsentType[eConsentType["privacyApproved"] = 2] = "privacyApproved";
    eConsentType[eConsentType["optInRejected"] = 3] = "optInRejected";
    eConsentType[eConsentType["optInApproved"] = 4] = "optInApproved";
})(eConsentType || (exports.eConsentType = eConsentType = {}));
