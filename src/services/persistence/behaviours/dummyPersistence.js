"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DummyPersistence = void 0;
const promiseFactory_1 = require("../../async/promiseFactory");
const logger_1 = require("../../log/logger");
class DummyPersistence {
    constructor() {
        this.data = new Map();
    }
    load(key) {
        return (0, promiseFactory_1.resolve)(this.loadSync(key));
    }
    loadSync(key) {
        logger_1.logger.warn("DummyPersistence::loadSync was called", key);
        return this.data.has(key) ? this.data.get(key) : undefined;
    }
    reset() {
        this.data.clear();
    }
    saveSync(key, data) {
        logger_1.logger.warn("DummyPersistence::saveSync was called", key);
        this.data.set(key, data);
    }
    save(key, data) {
        this.saveSync(key, data);
        return (0, promiseFactory_1.resolve)(true);
    }
}
exports.DummyPersistence = DummyPersistence;
