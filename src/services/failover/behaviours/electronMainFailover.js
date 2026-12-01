"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainFailover = void 0;
const logger_1 = require("../../log/logger");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const common_1 = require("./common");
const types_1 = require("../../types");
const common_2 = require("../common");
const common_3 = require("../../async/bridge/common");
const utils_1 = require("../../utils");
class ElectronMainFailover {
    constructor() {
        this.rendererBridgeIsAliveRequest = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.IS_RENDERER_ALIVE_REQUEST);
        this.rendererBridgeIsAliveResponse = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.IS_RENDERER_ALIVE_RESPONSE);
        this.splashBridgeIsAliveRequest = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.IS_SPLASH_ALIVE_REQUEST);
        this.splashBridgeIsAliveResponse = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.IS_SPLASH_ALIVE_RESPONSE);
    }
    static isAliveHelper(requestBridge, responseBridge, friendlyName) {
        return new Promise(async (resolve) => {
            let retriesCount = common_2.IS_ALIVE_RETRIES;
            let completed = false;
            responseBridge.subscribe(isAliveResponse => {
                completed = true;
                resolve(isAliveResponse.data);
            }, { once: true });
            do {
                try {
                    requestBridge.bridge(common_3.ELECTRON_MAIN_PROCESS_ID, true);
                    await (0, utils_1.sleep)(common_2.IS_ALIVE_MS);
                }
                catch (e) {
                    logger_1.logger.warn("ElectronMainFailover::isAliveHelper Timeout failed", friendlyName, types_1.CentralError.parse(e));
                }
                retriesCount++;
            } while (retriesCount > 0 && !completed);
            resolve(false);
        }).catch(e => {
            logger_1.logger.warn("ElectronMainFailover::isAliveHelper failed", friendlyName, types_1.CentralError.parse(e));
            return false;
        });
    }
    isSplashScreenAlive() {
        return ElectronMainFailover.isAliveHelper(this.splashBridgeIsAliveRequest, this.splashBridgeIsAliveResponse, "Splash");
    }
    isRendererAlive() {
        return ElectronMainFailover.isAliveHelper(this.rendererBridgeIsAliveRequest, this.rendererBridgeIsAliveResponse, "Renderer");
    }
}
exports.ElectronMainFailover = ElectronMainFailover;
