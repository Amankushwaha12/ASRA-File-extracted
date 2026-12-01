"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RendererNetworkStatus = void 0;
const types_1 = require("../types");
const eventHandler_1 = require("../../async/eventHandler");
const promiseFactory_1 = require("../../async/promiseFactory");
const logger_1 = require("../../log/logger");
const decorators_1 = require("../../decorators/decorators");
class RendererNetworkStatus {
    constructor() {
        this.onStatusChanged = new eventHandler_1.EventHandler();
        window.addEventListener("offline", this.internalOfflineListener);
        window.addEventListener("online", this.internalOnlineListener);
    }
    getNetworkStatus() {
        return (0, promiseFactory_1.resolve)(navigator.onLine ? types_1.eOnlineStatus.online : types_1.eOnlineStatus.noNetwork);
    }
    stop() {
        logger_1.logger.info("RendererNetworkStatus::stop");
        window.removeEventListener("offline", this.internalOfflineListener);
        window.removeEventListener("online", this.internalOnlineListener);
    }
    internalOfflineListener() {
        this.onStatusChanged.notify(types_1.eOnlineStatus.noNetwork);
    }
    internalOnlineListener() {
        this.onStatusChanged.notify(types_1.eOnlineStatus.online);
    }
}
exports.RendererNetworkStatus = RendererNetworkStatus;
__decorate([
    decorators_1.bind
], RendererNetworkStatus.prototype, "internalOfflineListener", null);
__decorate([
    decorators_1.bind
], RendererNetworkStatus.prototype, "internalOnlineListener", null);
