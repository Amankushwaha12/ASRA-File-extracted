"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAnalyticsAllowedOnThisInstallation = void 0;
const osService_1 = require("../os/osService");
function isAnalyticsAllowedOnThisInstallation() {
    return !osService_1.osService.metadata.isAIO && !osService_1.osService.metadata.isVenue;
}
exports.isAnalyticsAllowedOnThisInstallation = isAnalyticsAllowedOnThisInstallation;
