"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VersionDiagnosisReport = void 0;
const lodash_1 = require("lodash");
const promises_1 = require("fs/promises");
const path_1 = require("path");
const os_1 = require("os");
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const common_1 = require("./common");
const translation_1 = require("../../translation/translation");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const connection_1 = require("../../network/connection");
const osService_1 = require("../../os/osService");
const types_1 = require("../../version/types");
const common_2 = require("../../version/common");
const appInformationService_1 = require("../../appInformation/appInformationService");
const types_2 = require("../../types");
const logger_1 = require("../../log/logger");
const dummyCentralRemoteConfiguration_1 = require("../../configuration/remote/behaviours/dummyCentralRemoteConfiguration");
const dummyPersistence_1 = require("../../persistence/behaviours/dummyPersistence");
const mainNetworkStatus_1 = require("../../network/behaviours/mainNetworkStatus");
const nodeDnsResolver_1 = require("../../network/behaviours/nodeDnsResolver");
const fetchBehaviour_1 = require("../../network/behaviours/fetchBehaviour");
const nodeMainDownload_1 = require("../../network/behaviours/nodeMainDownload");
const types_3 = require("../../os/types");
class VersionDiagnosisReport extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.title = translation_1.translation.VERSION_DIAGNOSIS_PROCESS_TITLE;
    }
    async report() {
        let tests = [this.isVersionCompatible()];
        return await this.runTests(tests, this.title);
    }
    async isVersionCompatible() {
        let result = {
            title: translation_1.translation.VERSION_DIAGNOSIS_PROCESS_SUBJECT, success: true, result: translation_1.translation.DIAGNOSIS_TEST_PASSED
        };
        try {
            let test = centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri;
        }
        catch (e) {
            centralRemoteConfiguration_1.centralRemoteConfiguration.init(new dummyCentralRemoteConfiguration_1.DummyCentralRemoteConfiguration(), new dummyPersistence_1.DummyPersistence());
        }
        if (!connection_1.connection.isInitialized()) {
            let fetchBehaviour = new fetchBehaviour_1.FetchBehaviour();
            let fetchDownload = new nodeMainDownload_1.NodeMainDownload();
            connection_1.connection.init(fetchBehaviour, new mainNetworkStatus_1.MainNetworkStatus(), fetchDownload, new nodeDnsResolver_1.NodeDnsResolver());
        }
        let host = centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri;
        let osPart = osService_1.osService.osType === types_3.eOSType.mac ? '-mac' : '';
        let url = `${host}/AutoUpdate/Updates/ByProductId/1/latest${osPart}.yml`;
        let tempFolderName = await (0, promises_1.mkdtemp)((0, path_1.join)((0, os_1.tmpdir)(), "central-ut-"));
        let targetFile = (0, path_1.join)(tempFolderName, "response.yaml");
        try {
            await connection_1.connection.download(url, targetFile);
            if (osService_1.osService.existsSync(targetFile)) {
                let serverData = osService_1.osService.readFileSync(targetFile);
                let pattern = new RegExp("(\\d+\\.\\d+\\.\\d+)");
                let matches = pattern.exec(serverData);
                if (matches) {
                    let version = matches[0];
                    let verArr = version.split(".");
                    let iVersion = new types_1.Version((0, lodash_1.toNumber)(verArr[0]), (0, lodash_1.toNumber)(verArr[1] || 0), (0, lodash_1.toNumber)(verArr[2] || 0), (0, lodash_1.toNumber)(verArr[3] || 0));
                    let stringVersion = (0, common_2.versionMajorMinorFixToString)(appInformationService_1.appInformationService.version);
                    if ((0, common_2.compareVersions)(appInformationService_1.appInformationService.version, iVersion) < 0) {
                        result = {
                            ...result,
                            result: `Failed central version is ${stringVersion} while newest version is:${version}`,
                            success: false
                        };
                    }
                }
                osService_1.osService.deleteSync(targetFile);
            }
        }
        catch (e) {
            logger_1.logger.log("error:", types_2.CentralError.parse(e));
        }
        return result;
    }
}
exports.VersionDiagnosisReport = VersionDiagnosisReport;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.VERSION_DIAGNOSIS_PROCESS_SUBJECT)
], VersionDiagnosisReport.prototype, "isVersionCompatible", null);
