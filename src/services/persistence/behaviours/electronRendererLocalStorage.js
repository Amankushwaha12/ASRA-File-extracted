"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererLocalStorage = void 0;
const promiseFactory_1 = require("../../async/promiseFactory");
const utils_1 = require("../../utils");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
class ElectronRendererLocalStorage {
    constructor() {
        this.cache = new Map();
    }
    load(key) {
        return (0, promiseFactory_1.resolve)(this.loadSync(key));
    }
    loadSync(key) {
        let internalKey = ElectronRendererLocalStorage.getInternalKey(key);
        if (!this.cache.has(internalKey)) {
            let str = localStorage.getItem(ElectronRendererLocalStorage.getInternalKey(key));
            this.cache.set(internalKey, str ? (0, utils_1.tryParse)(str) : undefined);
        }
        return this.cache.get(internalKey);
    }
    saveSync(key, data) {
        let internalKey = ElectronRendererLocalStorage.getInternalKey(key);
        try {
            this.cache.set(internalKey, data);
        }
        catch (e) {
            logger_1.logger.warn("ElectronRendererLocalStorage::saveSync could not set value in cache", key);
            this.cache.delete(internalKey);
        }
        let serialized = JSON.stringify(data);
        try {
            localStorage.setItem(internalKey, serialized);
        }
        catch (e) {
            logger_1.logger.warn("ElectronRendererLocalStorage::saveSync failed to persist", key, types_1.CentralError.parse(e).message);
            if (!this.removeOtherHostsKeys()) {
                return;
            }
            try {
                localStorage.setItem(internalKey, serialized);
            }
            catch (retryError) {
                logger_1.logger.warn("ElectronRendererLocalStorage::saveSync could not persist", key, "even after removing other hosts' entries", types_1.CentralError.parse(retryError).message);
            }
        }
    }
    removeOtherHostsKeys() {
        let ownPrefix = ElectronRendererLocalStorage.getInternalKey("");
        let keysToDelete = [];
        try {
            for (let i = 0; i < localStorage.length; ++i) {
                let key = localStorage.key(i);
                if (key && !key.startsWith(ownPrefix) && OTHER_HOST_KEY_REGEX.test(key)) {
                    keysToDelete.push(key);
                }
            }
            for (let key of keysToDelete) {
                localStorage.removeItem(key);
                this.cache.delete(key);
            }
            keysToDelete.length && logger_1.logger.info("ElectronRendererLocalStorage::removeOtherHostsKeys removed", keysToDelete.length, "entries of other hosts");
        }
        catch (e) {
            logger_1.logger.warn("ElectronRendererLocalStorage::removeOtherHostsKeys failed", types_1.CentralError.parse(e).message);
        }
        return keysToDelete.length > 0;
    }
    save(key, data) {
        this.saveSync(key, data);
        return (0, promiseFactory_1.resolve)(true);
    }
    static getInternalKey(key) {
        return `${centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri}_${key}`;
    }
    removeItem(key) {
        let internalKey = ElectronRendererLocalStorage.getInternalKey(key);
        this.cache.delete(internalKey);
        localStorage.removeItem(internalKey);
    }
    reset() {
        try {
            this.cache.clear();
            if (localStorage.length === 0) {
                return;
            }
            let keysToDelete = [];
            let emptyKey = ElectronRendererLocalStorage.getInternalKey("");
            for (let i = 0; i < localStorage.length; ++i) {
                let key = localStorage.key(i);
                if (key && key.startsWith(emptyKey)) {
                    keysToDelete.push(key);
                }
            }
            for (let key of keysToDelete) {
                localStorage.removeItem(key);
            }
        }
        catch (e) {
            logger_1.logger.error("LocalStoragePersistent::reset failed", types_1.CentralError.parse(e).message);
        }
    }
}
exports.ElectronRendererLocalStorage = ElectronRendererLocalStorage;
const OTHER_HOST_KEY_REGEX = /^https?:\/\/[^_]+_.+/;
