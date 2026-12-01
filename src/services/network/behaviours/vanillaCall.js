"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VanillaCall = void 0;
const promiseFactory_1 = require("../../async/promiseFactory");
const utils_1 = require("../../utils");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
class VanillaCall {
    get(uri) {
        let p = (0, promiseFactory_1.promisify)(this.makeCall);
        return p(uri, "get", undefined);
    }
    post(uri, data) {
        let p = (0, promiseFactory_1.promisify)(this.makeCall);
        return p(uri, "post", data);
    }
    makeCall(uri, method, data, done) {
        let xhr = new XMLHttpRequest();
        xhr.open(method, uri);
        xhr.setRequestHeader("Content-Type", "application/json");
        for (let key of Object.keys(centralRemoteConfiguration_1.centralRemoteConfiguration.customHeaders)) {
            xhr.setRequestHeader(key, centralRemoteConfiguration_1.centralRemoteConfiguration.customHeaders[key]);
        }
        xhr.onload = () => {
            try {
                if (xhr.status === 200) {
                    done(null, (0, utils_1.tryParse)(xhr.response));
                }
                else {
                    done(`VanillaCall::makeCall error has occurred ${xhr.status} ${xhr.statusText}`, null);
                }
            }
            catch (e) {
                let errorMessage = "Unknown error";
                if (e instanceof Error) {
                    errorMessage = e.message;
                }
                done(`VanillaCall::makeCall inner error has occurred ${errorMessage}`, null);
            }
        };
        xhr.onerror = () => done(`error has occurred ${xhr.status} ${xhr.statusText}`, null);
        xhr.send(data ? JSON.stringify(data) : undefined);
    }
}
exports.VanillaCall = VanillaCall;
