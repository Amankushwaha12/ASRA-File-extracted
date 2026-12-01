"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UniqueProductCollection = void 0;
const product_1 = require("./product");
class UniqueProductCollection {
    constructor() {
        this.productsByMajorVersion = new Map();
    }
    static getUniqueName(name) {
        if (!UniqueProductCollection.aliases.hasOwnProperty(name)) {
            UniqueProductCollection.aliases[name] = name.replace(UNIQUIFY_PRODUCT_NAME, "").toLocaleLowerCase();
        }
        return UniqueProductCollection.aliases[name];
    }
    getOrCreate(name, majorVersion) {
        let uniqueName = UniqueProductCollection.getUniqueName(name);
        if (!this.productsByMajorVersion.has(majorVersion)) {
            this.productsByMajorVersion.set(majorVersion, new Map());
        }
        let productsByMajor = this.productsByMajorVersion.get(majorVersion);
        if (!productsByMajor.has(uniqueName)) {
            productsByMajor.set(uniqueName, new product_1.Product(name, majorVersion));
        }
        return productsByMajor.get(uniqueName);
    }
    getAll() {
        return [...this.productsByMajorVersion.values()].reduce((acc, current) => acc.concat(...current.values()), []);
    }
    union(source) {
        for (let sourceRepositoryVersion of source.productsByMajorVersion.keys()) {
            let sourceProductsByVersion = source.productsByMajorVersion.get(sourceRepositoryVersion);
            if (!this.productsByMajorVersion.has(sourceRepositoryVersion)) {
                this.productsByMajorVersion.set(sourceRepositoryVersion, sourceProductsByVersion);
            }
            else {
                let productsByVersion = this.productsByMajorVersion.get(sourceRepositoryVersion);
                for (let product of [...sourceProductsByVersion.values()]) {
                    let productName = UniqueProductCollection.getUniqueName(product.name);
                    if (productsByVersion.has(productName)) {
                        productsByVersion.get(productName).merge(product);
                    }
                    else {
                        productsByVersion.set(productName, product);
                    }
                }
            }
        }
    }
    get count() {
        return this.productsByMajorVersion.size;
    }
}
exports.UniqueProductCollection = UniqueProductCollection;
UniqueProductCollection.aliases = {};
const UNIQUIFY_PRODUCT_NAME = /[^a-zA-Z0-9_]|\s*plugin$|\s*piano$/ig;
