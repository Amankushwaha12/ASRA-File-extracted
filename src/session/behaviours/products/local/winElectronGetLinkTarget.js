"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WinLinkHelper = void 0;
const fs_1 = require("fs");
const electron_1 = require("electron");
const promiseFactory_1 = require("../../../../services/async/promiseFactory");
class WinLinkHelper {
    constructor() {
        this.lStatPromisified = (0, promiseFactory_1.promisify)(fs_1.lstat);
    }
    async isLink(path) {
        await this.lStatPromisified(path);
        return path.endsWith(".lnk");
    }
    getLinkTarget(path) {
        return (0, promiseFactory_1.resolve)(electron_1.shell.readShortcutLink(path).target);
    }
}
exports.WinLinkHelper = WinLinkHelper;
