"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MacLinkHelper = void 0;
const promiseFactory_1 = require("../../../../services/async/promiseFactory");
const fs_1 = require("fs");
class MacLinkHelper {
    constructor() {
        this.lStatPromisified = (0, promiseFactory_1.promisify)(fs_1.lstat);
        this.helper = (0, promiseFactory_1.promisify)(fs_1.readlink);
    }
    async isLink(path) {
        let stats = await this.lStatPromisified(path);
        return stats.isSymbolicLink();
    }
    getLinkTarget(path) {
        return this.helper(path);
    }
}
exports.MacLinkHelper = MacLinkHelper;
