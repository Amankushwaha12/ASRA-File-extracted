"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FetchBehaviour = void 0;
const logger_1 = require("../../log/logger");
const promiseFactory_1 = require("../../async/promiseFactory");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const utils_1 = require("../../utils");
const OK = 200;
const NO_RESPONSE = 204;
const TOO_MANY_ATTEMPTS_STATUS = [403, 429, 503];
const TOO_MANY_ATTEMPTS = /Current session has been terminated|iframe src=.+?cloudfront\.net/;
class FetchBehaviour {
    constructor() {
        this.abortController = new AbortController();
    }
    static getHeaders() {
        return new Headers({
            "Content-Type": "application/json",
            "Accept-Encoding": "deflate, gzip",
            ...centralRemoteConfiguration_1.centralRemoteConfiguration.customHeaders
        });
    }
    async get(uri) {
        let start = new Date();
        logger_1.logger.verbose("FetchBehaviour::get", uri);
        try {
            let res = await fetch(uri, {
                method: "get",
                credentials: "include",
                cache: "no-store",
                headers: FetchBehaviour.getHeaders(),
                signal: this.abortController.signal
            });
            if (res.status === OK) {
                let contentType = res.headers.get("content-type") || "";
                if (contentType.includes("application/json")) {
                    let result = await res.json();
                    logger_1.logger.verbose(result);
                    return result;
                }
                else {
                    let text = await res.text();
                    let result = (0, utils_1.tryParse)(text);
                    if (result) {
                        logger_1.logger.warn(`FetchCall::get application/json received something else ${contentType} but was able to recover`);
                        return result;
                    }
                    logger_1.logger.error(`FetchCall::get expected json but received something else ${contentType}`, text);
                    return (0, promiseFactory_1.reject)("Server responded with an error, please try again later");
                }
            }
            else if (res.status === NO_RESPONSE) {
                logger_1.logger.warn(`FetchCall::get expected json but received empty response`);
                return null;
            }
            else {
                return FetchBehaviour.handleErrorResponses(uri, res);
            }
        }
        catch (e) {
            logger_1.logger.error(`FetchCall::get an internal error has occurred while calling ${uri}`, e);
            return (0, promiseFactory_1.reject)("Network error or no-network");
        }
        finally {
            let elapsedTime = (0, utils_1.getElapsedTime)(start) * .001;
            logger_1.logger.info("FetchBehaviour::get", uri, `completed after ${elapsedTime.toFixed(2)}s`);
        }
    }
    async post(uri, data) {
        let start = new Date();
        logger_1.logger.verbose("FetchBehaviour::post", uri, data);
        try {
            let res = await fetch(uri, {
                method: "post",
                credentials: "include",
                headers: FetchBehaviour.getHeaders(),
                body: JSON.stringify(data),
                signal: this.abortController.signal
            });
            if (res.status === 200) {
                let contentType = res.headers.get("content-type") || "";
                if (contentType.includes("application/json")) {
                    let result = await res.json();
                    logger_1.logger.verbose(result);
                    return result;
                }
                else {
                    let text = await res.text();
                    logger_1.logger.error(`FetchCall::post expected json but received something else ${contentType}`, text);
                    return (0, promiseFactory_1.reject)("Server responded with an error, please try again later");
                }
            }
            else {
                return FetchBehaviour.handleErrorResponses(uri, res);
            }
        }
        catch (e) {
            logger_1.logger.error(`FetchCall::post an inner error has occurred while calling ${uri}`, e);
            return (0, promiseFactory_1.reject)("Network error or no-network");
        }
        finally {
            let elapsedTime = (0, utils_1.getElapsedTime)(start) * .001;
            logger_1.logger.info("FetchBehaviour::post", uri, data, `completed after ${elapsedTime.toFixed(2)}s`);
        }
    }
    static async handleErrorResponses(uri, res) {
        logger_1.logger.error(`FetchCall::post an error has occurred while calling ${uri} - ${res.status} [${res.statusText}]`);
        if (TOO_MANY_ATTEMPTS_STATUS.includes(res.status) && TOO_MANY_ATTEMPTS.test(await res.text())) {
            return (0, promiseFactory_1.reject)("Too many attempts, please try again later");
        }
        else {
            return (0, promiseFactory_1.reject)("Waves Servers are unavailable, please try again later");
        }
    }
    stop() {
        this.abortController.abort();
    }
}
exports.FetchBehaviour = FetchBehaviour;
