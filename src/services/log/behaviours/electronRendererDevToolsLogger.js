"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererDevToolsLogger = void 0;
const electronBaseConsoleLogger_1 = require("./electronBaseConsoleLogger");
const types_1 = require("../types");
const common_1 = require("./common");
class ElectronRendererDevToolsLogger extends electronBaseConsoleLogger_1.ElectronBaseConsoleLogger {
    constructor() {
        super();
        this.argManipulator = ((category, args) => (0, common_1.parseFirstArgAsDate)(args, "HH:MM:ss"));
    }
    get minLogCategory() {
        return types_1.eLogCategory.verbose;
    }
    set minLogCategory(_value) {
    }
}
exports.ElectronRendererDevToolsLogger = ElectronRendererDevToolsLogger;
