"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainMacExternalDevice = void 0;
const fs_1 = require("fs");
const eventHandler_1 = require("../../async/eventHandler");
const logger_1 = require("../../log/logger");
const lodash_1 = require("lodash");
const common_1 = require("./common");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const common_2 = require("../../async/bridge/common");
class ElectronMainMacExternalDevice {
    constructor() {
        this.eventBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.EXTERNAL_DEVICES_CHANGED);
        this.onDevicesChanged = new eventHandler_1.EventHandler();
        this.debouncedOnChange = (0, lodash_1.debounce)((event, file) => {
            logger_1.logger.verbose("ElectronMainMacExternalDevice:: notify debouncedOnChange", event, file);
            this.eventBridge.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, "changed");
        }, common_1.DELAYED_USB_DETECTION_MS);
        this.watcher = (0, fs_1.watch)("/Volumes", (event, file) => {
            logger_1.logger.verbose("ElectronMainMacExternalDevice:: /Volumes changed");
            this.debouncedOnChange(event, file || "[no file name]");
        });
    }
    static create() {
        return Promise.resolve(new ElectronMainMacExternalDevice());
    }
    stop() {
        logger_1.logger.info("ElectronMainMacExternalDevice::stop");
        this.debouncedOnChange.cancel();
        if (this.watcher) {
            this.watcher.close();
            this.watcher = null;
        }
    }
}
exports.ElectronMainMacExternalDevice = ElectronMainMacExternalDevice;
