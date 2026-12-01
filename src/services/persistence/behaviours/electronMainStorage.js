"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainStorage = void 0;
const utils_1 = require("../../utils");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const promiseFactory_1 = require("../../async/promiseFactory");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
const common_1 = require("./common");
const electron_store_1 = __importDefault(require("electron-store"));
class ElectronMainStorage {
    constructor() {
        this.store = new electron_store_1.default();
        this.getValuePromiseBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.STORAGE_GET_VALUE, (_, data) => this.load(data));
        this.setValuePromiseBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.STORAGE_SET_VALUE, (_, data) => {
            try {
                this.saveSync(data.key, data.value);
                return (0, promiseFactory_1.resolve)(true);
            }
            catch (e) {
                let parsedError = types_1.CentralError.parse(e);
                logger_1.logger.warn("ElectronMainStorage::setValuePromiseBridge failed", data?.key, parsedError.message);
                return (0, promiseFactory_1.resolve)(false);
            }
        });
    }
    load(key) {
        return (0, promiseFactory_1.resolve)(this.loadSync(key));
    }
    loadSync(key) {
        let internalKey = ElectronMainStorage.getInternalKey(key);
        let str = this.store.get(internalKey);
        return str ? (0, utils_1.tryParse)(str) : undefined;
    }
    saveSync(key, data) {
        let internalKey = ElectronMainStorage.getInternalKey(key);
        this.store.set(internalKey, JSON.stringify(data));
    }
    save(key, data) {
        this.saveSync(key, data);
        return (0, promiseFactory_1.resolve)(true);
    }
    static getInternalKey(key) {
        return `${centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri}_${key}`;
    }
    async reset() {
        try {
            let keysToDelete = [];
            let emptyKey = ElectronMainStorage.getInternalKey("");
            for (let key of Object.keys(this.store.store)) {
                if (key && key.startsWith(emptyKey)) {
                    keysToDelete.push(key);
                }
            }
            for (let key of keysToDelete) {
                this.store.delete(key);
            }
        }
        catch (e) {
            logger_1.logger.error("ElectronMainStorage::reset failed", types_1.CentralError.parse(e).message);
        }
    }
}
exports.ElectronMainStorage = ElectronMainStorage;
