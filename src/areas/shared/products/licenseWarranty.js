"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const React = __importStar(require("react"));
const utils_1 = require("../../../services/utils");
const types_1 = require("../../../products/types");
const externalLink_1 = require("../links/externalLink");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const translation_1 = require("../../../services/translation/translation");
const LicenseWarranty = (props) => {
    let { clientProductID, updateEligibility, warrantyEndDate } = props.license;
    let updateEligibilityDesc;
    switch (updateEligibility) {
        case types_1.eUpdateEligibility.hasLatest:
            updateEligibilityDesc = translation_1.translation.PRODUCTS__LICENSE_WARRANTY__LATEST_VERSION;
            break;
        case types_1.eUpdateEligibility.eligible:
            updateEligibilityDesc = translation_1.translation.PRODUCTS__LICENSE_WARRANTY__GET_LATEST_VERSION;
            break;
        case types_1.eUpdateEligibility.notCovered:
            updateEligibilityDesc = translation_1.translation.PRODUCTS__LICENSE_WARRANTY__RENEW_COVERAGE;
            break;
    }
    let below = React.createElement("div", null, updateEligibilityDesc);
    if (!warrantyEndDate) {
        return null;
    }
    switch (updateEligibility) {
        case types_1.eUpdateEligibility.eligible:
            below = React.createElement(externalLink_1.ExternalLink, { description: updateEligibilityDesc, uri: wavesData_1.wavesData.getProductLatestVersion(clientProductID, props.content) });
            break;
        case types_1.eUpdateEligibility.notCovered:
            below = React.createElement(externalLink_1.ExternalLink, { description: updateEligibilityDesc, uri: wavesData_1.wavesData.getWavesUpdatePlan(props.content) });
            break;
    }
    if (updateEligibility === types_1.eUpdateEligibility.disabled) {
        below = "";
    }
    return React.createElement("div", { className: "licenseWarranty", "aria-hidden": true },
        React.createElement("div", { className: "endDate" }, (0, utils_1.dateFormat)(warrantyEndDate, "mmm. dd, yyyy")),
        below);
};
exports.default = React.memo(LicenseWarranty);
