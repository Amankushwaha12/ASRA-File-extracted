"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
const path_1 = require("path");
const tls_1 = require("tls");
const url_1 = require("url");
const baseDiagnosisTestRunner_1 = require("./baseDiagnosisTestRunner");
const common_1 = require("./common");
const types_1 = require("../../centralProcesses/types");
const translation_1 = require("../../translation/translation");
const osService_1 = require("../../os/osService");
const testInstl_1 = require("../../centralProcesses/testInstl");
const logger_1 = require("../../log/logger");
const types_2 = require("../../types");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const utils_1 = require("../../utils");
class NodeInstlDiagnosisReport extends baseDiagnosisTestRunner_1.BaseDiagnosisTestRunner {
    constructor() {
        super();
        this.title = translation_1.translation.INSTL_DIAGNOSIS_PROCESS_TITLE;
    }
    async report() {
        let tests = [this.instlFileCreation(), this.instlSslCertificate()];
        return await this.runTests(tests, this.title);
    }
    async instlFileCreation() {
        let dir = osService_1.osService.osTempPath;
        let diagnosis = {
            title: translation_1.translation.INSTL_DIAGNOSIS_PROCESS_SUBJECT, success: true, result: translation_1.translation.DIAGNOSIS_TEST_PASSED
        };
        let proc = new testInstl_1.TestInstl(null, types_1.eCentralProcessSource.stabilityReport, [], dir);
        try {
            await proc.perform();
            let targetFiles = [(0, path_1.join)(dir, "test1"), (0, path_1.join)(dir, "test2")];
            let allFilesExists = true;
            for (let file of targetFiles) {
                allFilesExists = osService_1.osService.existsSync(file);
                osService_1.osService.deleteSync(file);
                if (!allFilesExists) {
                    break;
                }
            }
            if (!allFilesExists) {
                logger_1.logger.log("instlFileCreation: file not found", osService_1.osService.osTempPath);
                diagnosis = {
                    ...diagnosis, success: false, result: "FAILED: Instl couldn't create files correctly"
                };
            }
        }
        catch (e) {
            logger_1.logger.log("error in nodeInstlErrorReport:", types_2.CentralError.parse(e));
        }
        return diagnosis;
    }
    async instlSslCertificate() {
        const subject = translation_1.translation.INSTL_SSL_CERTIFICATE_DIAGNOSIS_SUBJECT;
        const resultFormat = translation_1.translation.INSTL_SSL_CERTIFICATE_DIAGNOSIS_RESULT;
        let diagnosis = {
            title: subject,
            success: true,
            result: ""
        };
        try {
            const apiBaseUri = centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri;
            if (!apiBaseUri || !apiBaseUri.startsWith("https://")) {
                diagnosis = { ...diagnosis, success: false, result: translation_1.translation.DIAGNOSIS_TEST_FAILED + " (no HTTPS API base URI configured)" };
                return diagnosis;
            }
            const url = new url_1.URL(apiBaseUri);
            const host = url.hostname;
            const port = parseInt(url.port, 10) || 443;
            const cert = await new Promise((resolve, reject) => {
                const socket = (0, tls_1.connect)({ host, port, servername: host, rejectUnauthorized: false }, () => {
                    const cert = socket.getPeerCertificate(false);
                    socket.destroy();
                    resolve(cert && Object.keys(cert).length > 0 ? cert : null);
                });
                socket.on("error", (err) => {
                    socket.destroy();
                    reject(err);
                });
            });
            if (!cert) {
                diagnosis = { ...diagnosis, success: false, result: translation_1.translation.DIAGNOSIS_TEST_FAILED + " (no certificate received)" };
                return diagnosis;
            }
            const issuer = (cert.issuer && (cert.issuer.O || cert.issuer.CN)) || "—";
            const expires = cert.valid_to || "—";
            diagnosis = { ...diagnosis, result: (0, utils_1.stringFormat)(resultFormat, issuer, expires) };
        }
        catch (e) {
            const msg = types_2.CentralError.parse(e).message;
            logger_1.logger.warn("NodeInstlDiagnosisReport::instlSslCertificate", msg);
            diagnosis = { ...diagnosis, success: false, result: translation_1.translation.DIAGNOSIS_TEST_FAILED + " (" + msg + ")" };
        }
        return diagnosis;
    }
}
exports.default = NodeInstlDiagnosisReport;
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.INSTL_DIAGNOSIS_PROCESS_SUBJECT)
], NodeInstlDiagnosisReport.prototype, "instlFileCreation", null);
__decorate([
    (0, common_1.diagnosisTestTimeout)(common_1.TIMEOUT_FOR_DIAGNOSIS_TEST, () => translation_1.translation.INSTL_SSL_CERTIFICATE_DIAGNOSIS_SUBJECT)
], NodeInstlDiagnosisReport.prototype, "instlSslCertificate", null);
