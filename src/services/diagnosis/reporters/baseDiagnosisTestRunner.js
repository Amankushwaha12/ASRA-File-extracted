"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseDiagnosisTestRunner = void 0;
const lodash_1 = require("lodash");
const eventHandler_1 = require("../../async/eventHandler");
const types_1 = require("../../async/types");
const utils_1 = require("../../utils");
const SLEEP_TIMEOUT_MS = 50;
class BaseDiagnosisTestRunner {
    constructor() {
        this.onProgress = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
    }
    async runTests(tests, testTitle) {
        let result = [];
        for (let i in tests) {
            result.push(await tests[i]);
            await (0, utils_1.sleep)(SLEEP_TIMEOUT_MS);
            this.onProgress.notify({
                progress: ((0, lodash_1.toNumber)(i) + 1) * 100 / tests.length, title: testTitle, status: types_1.eProgressStatus.running,
                description: "",
                canBeCancelled: types_1.eProgressCanBeCancelled.no
            });
        }
        return result.filter(test => !!test.title);
    }
}
exports.BaseDiagnosisTestRunner = BaseDiagnosisTestRunner;
