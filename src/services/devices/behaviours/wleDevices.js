"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WleDevices = void 0;
const eventHandler_1 = require("../../async/eventHandler");
const logger_1 = require("../../log/logger");
const wleService_1 = require("../../wle/wleService");
const externalDevices_1 = require("../../externalDevices/externalDevices");
const osService_1 = require("../../os/osService");
class WleDevices {
    constructor() {
        this.onChange = new eventHandler_1.EventHandler();
        externalDevices_1.externalDevices.onDevicesChanged.subscribe(async () => {
            logger_1.logger.verbose("WleDevices:: rescanning");
            let result = await this.getDevices();
            logger_1.logger.info("WleDevices:: reported", ...result.map(d => `${osService_1.osService.newLineSeparator}\t${d.id} ${d.name}`));
            this.onChange.notify(result);
        });
    }
    getDevices() {
        return wleService_1.wleService.getDevices();
    }
    getDevice(id) {
        return wleService_1.wleService.getDevice(id);
    }
}
exports.WleDevices = WleDevices;
