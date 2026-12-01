"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CentralServiceStatistics = void 0;
const zlib_1 = require("zlib");
const lodash_1 = require("lodash");
const osService_1 = require("../../os/osService");
const connection_1 = require("../../network/connection");
const logger_1 = require("../../log/logger");
const appInformationService_1 = require("../../appInformation/appInformationService");
const types_1 = require("../../types");
const utils_1 = require("../../utils");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const common_1 = require("../../version/common");
class CentralServiceStatistics {
    static gzipToBase64(text) {
        return (0, zlib_1.gzipSync)(text).toString("base64");
    }
    constructor(installAbortLogTelemetry) {
        this.installAbortLogTelemetry = installAbortLogTelemetry;
    }
    static sanitizeErrorInfoObject(errorObject) {
        return JSON.parse(JSON.stringify(errorObject, (key, value) => CentralServiceStatistics.sensitiveErrorInfoKeys.has(key.toLowerCase()) ? undefined : value));
    }
    async report(sessionData, source, productVersionIDs, result) {
        try {
            if (!sessionData.loggedIn) {
                return false;
            }
            let errorInfo = null;
            if (!result.success) {
                let errorObject = CentralServiceStatistics.sanitizeErrorInfoObject(result.error?.object ?? result.error ?? result);
                if (!(0, lodash_1.isEmpty)(errorObject)) {
                    errorInfo = JSON.stringify(errorObject);
                }
            }
            let installLogInfoList = productVersionIDs.filter(pvi => !!pvi).map(pvi => {
                return { ProductVersionID: pvi };
            });
            if (!installLogInfoList || !installLogInfoList.length) {
                logger_1.logger.info(`${this.constructor.name}::report no product info`);
                return true;
            }
            let abortInstlLog = null;
            if (this.installAbortLogTelemetry.shouldAttachAbortLog(source, result)) {
                abortInstlLog = await this.installAbortLogTelemetry.collectLatestAbortLog(source);
            }
            let errorInfoPayload = {
                OriginalError: errorInfo ?? "",
                InstlLogInfo: abortInstlLog ?? "",
                CentralLogInfo: ""
            };
            let hasErrorInfo = !!(errorInfoPayload.OriginalError || errorInfoPayload.InstlLogInfo || errorInfoPayload.CentralLogInfo);
            errorInfo = hasErrorInfo ? CentralServiceStatistics.gzipToBase64(JSON.stringify(errorInfoPayload)) : null;
            let request = {
                TimeToken: sessionData.timeToken,
                UserGuid: sessionData.userGuid,
                ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version),
                InstallLogInfoList: installLogInfoList,
                ErrorInfo: errorInfo,
                InstallSourceID: source,
                OSTypeID: osService_1.osService.osType,
                OSVersion: (0, utils_1.trimTrailingZeros)((0, common_1.versionToString)(osService_1.osService.osVersion)),
                Success: result.success,
                Duration: result.duration,
                LastStatus: null,
                HostType: osService_1.osService.hostType,
                isAIO: osService_1.osService.metadata.isAIO,
                isVenue: osService_1.osService.metadata.isVenue,
                cpuModel: osService_1.osService.metadata.cpuModel
            };
            await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.postInstallLogInfoUri, request);
            return true;
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.warn(`${this.constructor.name}::report failed`, parsedError);
            return false;
        }
    }
}
exports.CentralServiceStatistics = CentralServiceStatistics;
CentralServiceStatistics.sensitiveErrorInfoKeys = new Set([
    "Authorization",
    "centralParsedError",
    "Cookie",
    "COOKIE_JAR",
    "CUSTOM_HEADERS",
    "customisedUri",
    "KeyPairID",
    "Password",
    "Policy",
    "PRIVATE_KEY",
    "PRIVATE_KEY_FILE",
    "SessionToken",
    "Signature",
    "TimeToken"
].map(key => key.toLowerCase()));
