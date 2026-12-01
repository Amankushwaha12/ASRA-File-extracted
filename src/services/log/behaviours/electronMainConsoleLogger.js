"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainConsoleLogger = void 0;
const chalk_1 = __importDefault(require("chalk"));
const common_1 = require("./common");
const electronBaseConsoleLogger_1 = require("./electronBaseConsoleLogger");
const types_1 = require("../types");
class ElectronMainConsoleLogger extends electronBaseConsoleLogger_1.ElectronBaseConsoleLogger {
    constructor(minLogCategory = types_1.eLogCategory.verbose) {
        super();
        this._minLogCategory = minLogCategory;
        this.argManipulator = (category, args) => {
            if (args.length > 2 && args[1]?.constructor.name === "String") {
                args[1] = ElectronMainConsoleLogger.colorize(category, args[1]);
            }
            return (0, common_1.parseFirstArgAsDate)(args, "HH:MM:ss");
        };
    }
    get minLogCategory() {
        return this._minLogCategory;
    }
    set minLogCategory(_value) {
    }
    static colorize(category, text) {
        switch (category) {
            case types_1.eLogCategory.critical:
                return chalk_1.default.magenta(text);
            case types_1.eLogCategory.error:
                return chalk_1.default.redBright(text);
            case types_1.eLogCategory.warning:
                return chalk_1.default.yellowBright(text);
            case types_1.eLogCategory.info:
                return chalk_1.default.greenBright(text);
            case types_1.eLogCategory.verbose:
                return chalk_1.default.blueBright(text);
            default:
                return text;
        }
    }
}
exports.ElectronMainConsoleLogger = ElectronMainConsoleLogger;
