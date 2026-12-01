"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RendererWebStatisticsReporter = void 0;
const logger_1 = require("../../log/logger");
const requests = {
    name: "requests",
    columns: {
        url: { name: "url" },
        duration: { name: "duration" }
    }
};
class RendererWebStatisticsReporter {
    constructor() {
        this.db = null;
        try {
            let request = window.indexedDB.open(this.constructor.name, 1);
            request.onerror = (_e) => {
            };
            request.onsuccess = (e) => {
                this.db = e.target.result;
            };
            request.onupgradeneeded = (e) => {
                this.db = e.target.result;
                const store = this.db.createObjectStore(requests.name, {
                    keyPath: "id",
                    autoIncrement: true
                });
                store.createIndex(requests.columns.url.name, requests.columns.url.name, { unique: false });
                store.createIndex(requests.columns.duration.name, requests.columns.duration.name, { unique: false });
            };
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}:: failed to init`);
        }
    }
    logRequest(url, duration) {
        try {
            this.db?.transaction([requests.name], "readwrite")?.objectStore(requests.name)?.add({ url, duration });
        }
        catch (e) {
        }
    }
    dump() {
        return new Promise((resolve, reject) => {
            let openCursor = null;
            try {
                let results = [];
                openCursor = this.db?.transaction(requests.name).objectStore(requests.name).openCursor();
                openCursor?.addEventListener("success", e => {
                    let cursor = e.target.result;
                    if (cursor) {
                        results.push({ url: cursor.value.url, duration: cursor.value.duration });
                        cursor.continue();
                    }
                    else {
                        resolve(JSON.stringify(results));
                    }
                });
                openCursor?.addEventListener("error", reject);
            }
            catch (e) {
                reject(e);
            }
        });
    }
    stop() {
        logger_1.logger.info();
    }
}
exports.RendererWebStatisticsReporter = RendererWebStatisticsReporter;
