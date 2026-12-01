"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererEncryptedStorage = void 0;
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("./common");
const utils_1 = require("../../utils");
const logger_1 = require("../../log/logger");
class ElectronRendererEncryptedStorage {
    constructor() {
        this.getValuePromiseBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.ENCRYPTED_GET_VALUE);
        this.setValuePromiseBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.ENCRYPTED_SET_VALUE);
    }
    async load(key) {
        let result = undefined;
        let resultStr = await this.getValuePromiseBridge.send(key);
        if (resultStr) {
            result = (0, utils_1.tryParse)(resultStr);
        }
        return result;
    }
    loadSync(_) {
        throw new Error(`${this.constructor.name}::loadSync method not implemented.`);
    }
    reset() {
        throw new Error(`${this.constructor.name}::reset method not implemented.`);
    }
    async save(key, data) {
        let success = await this.setValuePromiseBridge.send({ key: key, value: JSON.stringify(data) });
        if (!success) {
            logger_1.logger.warn(`${this.constructor.name}::save failed to save value for ${key}`);
        }
        return success;
    }
    saveSync(key, data) {
        this.save(key, data).then();
    }
}
exports.ElectronRendererEncryptedStorage = ElectronRendererEncryptedStorage;
