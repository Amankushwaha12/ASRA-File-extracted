"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererConsoleBridge = void 0;
const types_1 = require("../types");
const common_1 = require("./common");
const common_2 = require("../../async/bridge/common");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
class ElectronRendererConsoleBridge {
    constructor(windowListenerID) {
        this.id = windowListenerID;
        this.mainBridge = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.LOGGER_EVENT_DUMMY_HANDLER);
        this.mainLogLevelChangedBridge = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.LOGGER_DUMMY_MIN_LEVEL_CHANGED_HANDLER);
    }
    get minLogCategory() {
        return types_1.eLogCategory.info;
    }
    set minLogCategory(_value) {
    }
    log(...args) {
        if (args.length === 0 || !args[0]) {
            return;
        }
        this.info(...args);
    }
    verbose(...args) {
        this.logIf(types_1.eLogCategory.verbose, args);
    }
    info(...args) {
        this.logIf(types_1.eLogCategory.info, args);
    }
    warn(...args) {
        this.logIf(types_1.eLogCategory.warning, args);
    }
    error(...args) {
        this.logIf(types_1.eLogCategory.error, args);
    }
    critical(...args) {
        this.logIf(types_1.eLogCategory.critical, args);
    }
    logIf(category, args) {
        if (this.minLogCategory <= category) {
            this.mainBridge.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, {
                category: category,
                args: args
            });
        }
    }
}
exports.ElectronRendererConsoleBridge = ElectronRendererConsoleBridge;
