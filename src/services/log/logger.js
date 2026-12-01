"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logger = void 0;
const lodash_1 = require("lodash");
const types_1 = require("./types");
class Logger {
    constructor() {
        this._minLogCategory = types_1.eLogCategory.info;
        this.behaviours = [];
    }
    addBehaviour(behaviour) {
        this.behaviours.push(behaviour);
        behaviour.minLogCategory = this._minLogCategory;
    }
    log(...args) {
        if (!args || !args[0]) {
            return;
        }
        let injectDateIndex = 0;
        if (args[0] in types_1.eLogCategory && (0, lodash_1.isNumber)(args[0])) {
            args[0] = types_1.eLogCategory[args[0]];
            injectDateIndex = 1;
        }
        args.splice(injectDateIndex, 0, new Date());
        for (let i = 0; i < args.length; ++i) {
            if ((0, lodash_1.isObject)(args[i])) {
                args[i] = Logger.redactSensitiveInfo(args[i]);
            }
        }
        this.behaviours.forEach(l => l.log(...args));
    }
    verbose(...args) {
        if (!Logger.prepareLogArgs(args, types_1.eLogCategory.verbose)) {
            return;
        }
        this.behaviours.forEach(l => l.verbose(...args));
    }
    info(...args) {
        if (!Logger.prepareLogArgs(args, types_1.eLogCategory.info)) {
            return;
        }
        this.behaviours.forEach(l => l.info(...args));
    }
    warn(...args) {
        if (!Logger.prepareLogArgs(args, types_1.eLogCategory.warning)) {
            return;
        }
        this.behaviours.forEach(l => l.warn(...args));
    }
    error(...args) {
        if (!Logger.prepareLogArgs(args, types_1.eLogCategory.error)) {
            return;
        }
        this.behaviours.forEach(l => l.error(...args));
    }
    critical(...args) {
        if (!Logger.prepareLogArgs(args, types_1.eLogCategory.critical)) {
            return;
        }
        this.behaviours.forEach(l => l.critical(...args));
    }
    static prepareLogArgs(args, category) {
        if (args.length === 0 || !args[0]) {
            return false;
        }
        let injectedArgs = [new Date()];
        if (args && category in types_1.eLogCategory && (0, lodash_1.isNumber)(category)) {
            injectedArgs.push((0, lodash_1.padEnd)(`[${types_1.eLogCategory[category]}]`, 10, " "));
        }
        args.splice(0, 0, ...injectedArgs);
        for (let i = 0; i < args.length; ++i) {
            if ((0, lodash_1.isObject)(args[i])) {
                args[i] = Logger.redactSensitiveInfo(args[i]);
            }
        }
        return true;
    }
    get minLogCategory() {
        return this._minLogCategory;
    }
    set minLogCategory(minLogCategory) {
        this._minLogCategory = minLogCategory;
        this.behaviours.forEach(behaviour => behaviour.minLogCategory = minLogCategory);
    }
    static redactSensitiveInfo(element) {
        try {
            return JSON.parse(JSON.stringify(element), (key, value) => {
                if (Logger.sRedactedKeys.has(key.toString().toLowerCase())) {
                    return "*********";
                }
                else {
                    return value;
                }
            });
        }
        catch (e) {
            return "Redacted";
        }
    }
}
Logger.sRedactedKeys = new Set(["Password", "SessionToken", "TimeToken"].map(item => item.toLowerCase()));
exports.logger = new Logger();
