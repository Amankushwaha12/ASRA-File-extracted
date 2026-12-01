"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eSplashCheckForUpdateStatus = void 0;
var eSplashCheckForUpdateStatus;
(function (eSplashCheckForUpdateStatus) {
    eSplashCheckForUpdateStatus[eSplashCheckForUpdateStatus["checking"] = 0] = "checking";
    eSplashCheckForUpdateStatus[eSplashCheckForUpdateStatus["hasUpdate"] = 1] = "hasUpdate";
    eSplashCheckForUpdateStatus[eSplashCheckForUpdateStatus["optionalUpdate"] = 2] = "optionalUpdate";
    eSplashCheckForUpdateStatus[eSplashCheckForUpdateStatus["noUpdate"] = 3] = "noUpdate";
    eSplashCheckForUpdateStatus[eSplashCheckForUpdateStatus["failed"] = 4] = "failed";
})(eSplashCheckForUpdateStatus || (exports.eSplashCheckForUpdateStatus = eSplashCheckForUpdateStatus = {}));
