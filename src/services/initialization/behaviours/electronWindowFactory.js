"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.electronWindowFactory = void 0;
const electron_1 = require("electron");
const utils_1 = require("../../utils");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
const common_1 = require("./common");
const openExternal_1 = require("../../externalProcess/openExternal");
class ElectronWindowFactory {
    create(options) {
        let result = new electron_1.BrowserWindow(options);
        if ((0, utils_1.isDev)() && options.webPreferences && options.webPreferences.devTools) {
            result.webContents.once("did-frame-finish-load", () => {
                if (!result.webContents.isDevToolsOpened()) {
                    logger_1.logger.verbose(`${this.constructor.name}::create opening devTools for window [${result.id}]`);
                    result.webContents.openDevTools();
                }
            });
        }
        result.webContents.setWindowOpenHandler(details => {
            logger_1.logger.warn(`${this.constructor.name}::create window handling open window request for window [${result.id}] url [${details.url}]`);
            this.openSafeUrl(details.url);
            return { action: "deny" };
        });
        result.webContents.on("render-process-gone", (e, details) => ElectronWindowFactory.onRendererProcessGone(e, details, result.id));
        result.on("unresponsive", (e) => logger_1.logger.error(`${this.constructor.name}::create window [${result.id}] has become unresponsive`, types_1.CentralError.parse(e)));
        return result;
    }
    static onRendererProcessGone(e, details, windowID) {
        let reason;
        let isError = true;
        switch (details?.reason) {
            case "clean-exit":
            case "killed":
                reason = "Closed";
                isError = false;
                break;
            case "abnormal-exit":
                reason = "Process exited with a non-zero exit code";
                break;
            case "crashed":
                reason = "Process crashed";
                break;
            case "integrity-failure":
                reason = "Windows code integrity checks failed";
                break;
            case "launch-failed":
                reason = "Process never successfully launched";
                break;
            case "oom":
                reason = "Process ran out of memory";
                break;
            default:
                reason = "N/A";
        }
        logger_1.logger.critical(`${this.constructor.name}::onRendererProcessGone window [${windowID}] closed for [${reason}]`, isError ? types_1.CentralError.parse(e) : "");
    }
    openSafeUrl(url) {
        if (common_1.ALLOWED_EXTERNAL_LINKS.some(d => d.test(url))) {
            logger_1.logger.verbose(`${this.constructor.name}::openSafeUrl open ${url} with external tool`);
            openExternal_1.openExternal.open(url)
                .catch(e => logger_1.logger.warn(`${this.constructor.name}::openSafeUrl failed to handle open external [${url}]`, types_1.CentralError.parse(e)));
        }
        else {
            logger_1.logger.warn(`${this.constructor.name}::openSafeUrl blocked ${url}`);
        }
    }
}
exports.electronWindowFactory = new ElectronWindowFactory();
