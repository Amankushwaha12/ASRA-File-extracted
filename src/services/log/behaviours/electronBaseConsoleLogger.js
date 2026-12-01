"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronBaseConsoleLogger = void 0;
const types_1 = require("../types");
class ElectronBaseConsoleLogger {
    writeIf(category, writerFunction, args) {
        if (this.minLogCategory <= category) {
            args = this.argManipulator?.(category, args) || args;
            writerFunction(...args);
        }
    }
    verbose(...args) {
        this.writeIf(types_1.eLogCategory.verbose, ElectronBaseConsoleLogger.consoleVerbose, args);
    }
    info(...args) {
        this.writeIf(types_1.eLogCategory.info, console.info, args);
    }
    warn(...args) {
        this.writeIf(types_1.eLogCategory.warning, console.warn, args);
    }
    error(...args) {
        this.writeIf(types_1.eLogCategory.error, console.error, args);
    }
    critical(...args) {
        this.writeIf(types_1.eLogCategory.critical, console.log, args);
    }
    log(...args) {
        this.writeIf(types_1.eLogCategory.info, console.info, args);
    }
}
exports.ElectronBaseConsoleLogger = ElectronBaseConsoleLogger;
ElectronBaseConsoleLogger.consoleVerbose = console.debug || console.info;
