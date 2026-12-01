"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainEncryptedStorage = void 0;
const crypto_1 = require("crypto");
const utils_1 = require("../../utils");
const types_1 = require("../../types");
const logger_1 = require("../../log/logger");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
const common_1 = require("./common");
const promiseFactory_1 = require("../../async/promiseFactory");
class ElectronMainEncryptedStorage {
    constructor(internalStorage) {
        this.algorithm = "aes-256-cbc";
        this.encoding = "hex";
        this.initializationVectorSize = 16;
        this.key = "988FD32D08A9A1DEA430F865FBF241C0";
        this.internalStorage = internalStorage;
        this.getValuePromiseBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.ENCRYPTED_GET_VALUE, (_, data) => this.loadAndDecryptString(data));
        this.setValuePromiseBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.ENCRYPTED_SET_VALUE, (_, data) => {
            try {
                this.saveEncryptedString(data.key, data.value);
                return (0, promiseFactory_1.resolve)(true);
            }
            catch (e) {
                let parsedError = types_1.CentralError.parse(e);
                logger_1.logger.warn("ElectronMainEncryptedStorage::setValuePromiseBridge failed", data?.key, parsedError.message);
                return (0, promiseFactory_1.resolve)(false);
            }
        });
    }
    async loadAndDecryptString(key) {
        let result;
        try {
            result = await this.internalStorage.load(key);
            if (!!result) {
                result = this.decrypt(result);
            }
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.warn(`${this.constructor.name}::loadAndDecryptString failed to read string`, parsedError.message);
        }
        return result;
    }
    async load(key) {
        let result = undefined;
        let stringValue = await this.loadAndDecryptString(key);
        if (stringValue) {
            result = (0, utils_1.tryParse)(stringValue);
        }
        return result;
    }
    loadSync(_) {
        throw new Error("Method not implemented");
    }
    reset() {
        throw new Error("Method not implemented");
    }
    saveEncryptedString(key, value) {
        this.internalStorage.saveSync(key, this.encrypt(value));
    }
    async save(key, data) {
        return await this.internalStorage.save(key, this.encrypt(JSON.stringify(data)));
    }
    saveSync(key, data) {
        this.saveEncryptedString(key, JSON.stringify(data));
    }
    decrypt(value) {
        let result = undefined;
        if (value) {
            try {
                let splitIndex = value.indexOf(":");
                let initializationVector = Buffer.from(value.substring(0, splitIndex) ?? "", this.encoding);
                let encrypted = Buffer.from(value.substring(splitIndex + 1), this.encoding);
                let decipher = (0, crypto_1.createDecipheriv)(this.algorithm, Buffer.from(this.key), initializationVector);
                result = Buffer.concat([decipher.update(encrypted), decipher.final()]).toString();
            }
            catch (e) {
                let parsedError = types_1.CentralError.parse(e);
                logger_1.logger.warn("ElectronRendererEncryptedLocalStorage::decrypt failed to decrypt", value, "will treat as non existent", parsedError.message, parsedError.stack);
            }
        }
        return result;
    }
    encrypt(value) {
        let initializationVector = (0, crypto_1.randomBytes)(this.initializationVectorSize);
        let cipher = (0, crypto_1.createCipheriv)(this.algorithm, Buffer.from(this.key), initializationVector);
        return `${initializationVector.toString(this.encoding)}:${Buffer.concat([cipher.update(value), cipher.final()])
            .toString(this.encoding)}`;
    }
}
exports.ElectronMainEncryptedStorage = ElectronMainEncryptedStorage;
