"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.uninstalledProductsStore = void 0;
const UNINSTALLED_PRODUCTS = "UNINSTALLED_PRODUCTS";
class UninstalledProductsStore {
    init(storageBehaviour) {
        this.storageBehaviour = storageBehaviour;
    }
    add(products) {
        let records = this.load();
        for (let product of products) {
            for (let guid of product.getGuids()) {
                let record = { guid: guid.toLowerCase(), repositoryKey: product.repositoryKey };
                if (!records.some(existing => this.isSameRecord(existing, record))) {
                    records.push(record);
                }
            }
        }
        this.save(records);
    }
    hasProduct(product) {
        if (product.isBundle && product.getGuids().length > 1) {
            return false;
        }
        let records = this.load();
        return product.getGuids().some(guid => records.some(record => record.repositoryKey === product.repositoryKey && record.guid === guid.toLowerCase()));
    }
    removeInstalled(products) {
        let installedRecords = new Set();
        for (let product of products) {
            if (!product.isInstalled) {
                continue;
            }
            for (let guid of product.getGuids()) {
                installedRecords.add(this.getRecordKey({ guid: guid.toLowerCase(), repositoryKey: product.repositoryKey }));
            }
        }
        if (installedRecords.size > 0) {
            this.save(this.load().filter(record => !installedRecords.has(this.getRecordKey(record))));
        }
    }
    removeRepository(repositoryKey) {
        this.save(this.load().filter(record => record.repositoryKey !== repositoryKey));
    }
    load() {
        return this.storageBehaviour.loadSync(UNINSTALLED_PRODUCTS) ?? [];
    }
    save(records) {
        this.storageBehaviour.saveSync(UNINSTALLED_PRODUCTS, records);
    }
    isSameRecord(a, b) {
        return this.getRecordKey(a) === this.getRecordKey(b);
    }
    getRecordKey(record) {
        return `${record.repositoryKey}:${record.guid}`;
    }
}
exports.uninstalledProductsStore = new UninstalledProductsStore();
