"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainConsoleBridge = void 0;
const types_1 = require("../types");
const common_1 = require("./common");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const electronMainConsoleLogger_1 = require("./electronMainConsoleLogger");
class ElectronMainConsoleBridge {
    constructor() {
        this.consoleLogger = new electronMainConsoleLogger_1.ElectronMainConsoleLogger();
        this.rendererBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.LOGGER_EVENT_DUMMY_HANDLER);
        this.rendererBridge.subscribe(ea => this.writeLog(ea.data.category, ...ea.data.args));
        this.rendererLogLevelChangedBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.LOGGER_DUMMY_MIN_LEVEL_CHANGED_HANDLER);
        this.rendererLogLevelChangedBridge.subscribe(newLogLevel => this.minLogCategory = newLogLevel.data);
    }
    get minLogCategory() {
        return this.consoleLogger.minLogCategory;
    }
    set minLogCategory(value) {
        this.consoleLogger.minLogCategory = value;
    }
    verbose(...args) {
    }
    info(...args) {
    }
    warn(...args) {
    }
    error(...args) {
    }
    critical(...args) {
    }
    log(...args) {
    }
    writeLog(category, ...args) {
        switch (category) {
            case types_1.eLogCategory.critical:
                this.consoleLogger.critical(...args);
                break;
            case types_1.eLogCategory.error:
                this.consoleLogger.error(...args);
                break;
            case types_1.eLogCategory.warning:
                this.consoleLogger.warn(...args);
                break;
            case types_1.eLogCategory.verbose:
                this.consoleLogger.verbose(...args);
                break;
            case types_1.eLogCategory.info:
            default:
                this.consoleLogger.info(...args);
        }
    }
}
exports.ElectronMainConsoleBridge = ElectronMainConsoleBridge;
