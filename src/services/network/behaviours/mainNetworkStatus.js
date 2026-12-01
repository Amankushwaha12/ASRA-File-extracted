"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MainNetworkStatus = void 0;
const types_1 = require("../types");
const eventHandler_1 = require("../../async/eventHandler");
const promiseFactory_1 = require("../../async/promiseFactory");
class MainNetworkStatus {
    constructor() {
        this.onStatusChanged = new eventHandler_1.EventHandler();
    }
    getNetworkStatus() {
        return (0, promiseFactory_1.resolve)(types_1.eOnlineStatus.online);
    }
}
exports.MainNetworkStatus = MainNetworkStatus;
