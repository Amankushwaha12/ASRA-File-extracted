"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TIMEOUT_FOR_DIAGNOSIS_TEST = exports.diagnosisTestTimeout = void 0;
function diagnosisTestTimeout(timeoutMS, getTestSubject) {
    return function (target, propKey, descriptor) {
        let originalMethod = descriptor.value;
        descriptor.value = function (...args) {
            return new Promise((resolve, reject) => {
                let timeout = setTimeout(() => resolve({ result: "Timed out", success: false, title: getTestSubject() }), timeoutMS);
                originalMethod.apply(this, args).then(r => {
                    timeout && clearTimeout(timeout);
                    resolve(r);
                }).catch(reject);
            });
        };
        return descriptor;
    };
}
exports.diagnosisTestTimeout = diagnosisTestTimeout;
exports.TIMEOUT_FOR_DIAGNOSIS_TEST = 10000;
