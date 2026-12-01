"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeDnsDiagnosisReport = void 0;
const promises_1 = require("dns/promises");
const url_1 = require("url");
const eventHandler_1 = require("../../async/eventHandler");
const translation_1 = require("../../translation/translation");
const promiseFactory_1 = require("../../async/promiseFactory");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const types_1 = require("../../types");
const utils_1 = require("../../utils");
const dummyCentralRemoteConfiguration_1 = require("../../configuration/remote/behaviours/dummyCentralRemoteConfiguration");
const dummyPersistence_1 = require("../../persistence/behaviours/dummyPersistence");
const MAX_WAIT_MS = 5000;
class NodeDnsDiagnosisReport {
    constructor() {
        this.onDone = new eventHandler_1.EventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
        this.title = translation_1.translation.DNS_DIAGNOSIS__PROCESS__TITLE;
    }
    async report() {
        let result = {
            title: translation_1.translation.DIAGNOSIS_TEST__ACCESS_TO_WAVES_SERVERS__TITLE,
            result: translation_1.translation.DIAGNOSIS_TEST_PASSED,
            success: true
        };
        try {
            let test = centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri;
        }
        catch (e) {
            centralRemoteConfiguration_1.centralRemoteConfiguration.init(new dummyCentralRemoteConfiguration_1.DummyCentralRemoteConfiguration(), new dummyPersistence_1.DummyPersistence());
        }
        try {
            let resolvedUrls = await (0, promiseFactory_1.whenAll)([
                this.resolveHost(centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri),
                this.resolveHost(centralRemoteConfiguration_1.centralRemoteConfiguration.webBaseUri)
            ]);
            if (resolvedUrls.some(r => !r)) {
                result = {
                    ...result, result: translation_1.translation.DIAGNOSIS_TEST_FAILED, success: false
                };
            }
        }
        catch (e) {
            result = { ...result, success: false, result: translation_1.translation.DIAGNOSIS__FAILED__MESSAGE };
        }
        return [result];
    }
    async resolveHost(host) {
        let result = true;
        host = (0, url_1.parse)(host).host || "";
        let reverseDns = await (0, promiseFactory_1.first)([(0, promises_1.resolve)(host).then(addresses => addresses?.[0] ?? "N/A")
                .catch(e => `N/A (${types_1.CentralError.parse(e).message})`),
            (0, utils_1.sleep)(MAX_WAIT_MS).then(() => "N/A (Timeout)")]);
        if (!reverseDns || reverseDns.includes("N/A") || reverseDns === "localhost" || reverseDns === "127.0.0.1" || reverseDns.match(/192\.168\.[0-9]{1,3}\.[0-9]{1,3}/)) {
            result = false;
        }
        return result;
    }
}
exports.NodeDnsDiagnosisReport = NodeDnsDiagnosisReport;
