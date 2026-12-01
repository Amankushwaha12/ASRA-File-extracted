"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FetchDownload = void 0;
const fs_1 = require("fs");
const logger_1 = require("../../log/logger");
const osService_1 = require("../../os/osService");
const types_1 = require("../../types");
const utils_1 = require("../../utils");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
class FetchDownload {
    constructor() {
        this.abortController = new AbortController();
    }
    async peek(uri) {
        let result = { success: false, lastModified: (0, utils_1.minDate)() };
        try {
            let peekRes = await fetch(uri, {
                method: "HEAD",
                cache: "no-store",
                headers: { ...centralRemoteConfiguration_1.centralRemoteConfiguration.customHeaders },
                signal: this.abortController.signal
            });
            if (peekRes.status === 200) {
                let lastModified = peekRes.headers.has("Last-Modified") ? new Date(peekRes.headers.get("Last-Modified") || "") : new Date();
                result = { success: true, lastModified: lastModified };
            }
            else {
                logger_1.logger.error("FetchDownload::peek failed for uri", uri, "returned status", peekRes.status, peekRes.statusText);
            }
        }
        catch (e) {
            logger_1.logger.error("FetchDownload::peek failed for uri", uri, types_1.CentralError.parse(e));
        }
        return result;
    }
    async download(uri, target) {
        let result = false;
        let start = new Date();
        try {
            let fetchRes = await fetch(uri, {
                cache: "no-store",
                headers: { ...centralRemoteConfiguration_1.centralRemoteConfiguration.customHeaders },
                signal: this.abortController.signal
            });
            if (fetchRes.status === 200) {
                let path = osService_1.osService.extractDirectory(target);
                let pathExists = await osService_1.osService.exists(path);
                if (pathExists || await osService_1.osService.makePath(path)) {
                    let content = new Uint8Array(await fetchRes.arrayBuffer());
                    await new Promise((resolve, reject) => {
                        let ws = (0, fs_1.createWriteStream)(target);
                        ws.on("finish", resolve);
                        ws.on("error", reject);
                        ws.end(content);
                    });
                    result = true;
                    logger_1.logger.verbose("FetchDownload::download done", target);
                }
                else {
                    logger_1.logger.warn("FetchDownload::download could not access or create the target directory", path);
                }
            }
        }
        catch (e) {
            logger_1.logger.error("FetchDownload::download failed for uri", uri, "target", target, types_1.CentralError.parse(e));
        }
        finally {
            let elapsedTime = (0, utils_1.getElapsedTime)(start) * .001;
            logger_1.logger.verbose("FetchDownload::get", uri, `completed after ${elapsedTime.toFixed(2)}s`);
        }
        return result;
    }
    stop() {
        this.abortController.abort();
    }
}
exports.FetchDownload = FetchDownload;
