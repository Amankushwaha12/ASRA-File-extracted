"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.withPrecache = exports.cached = exports.once = exports.bind = exports.enumerable = exports.withTimeoutAsync = exports.singleExecutionAsync = exports.logElapsedTimeAsync = exports.logElapsedTime = void 0;
const bind_decorator_1 = __importDefault(require("bind-decorator"));
const logger_1 = require("../log/logger");
const utils_1 = require("../utils");
const promiseFactory_1 = require("../async/promiseFactory");
function logElapsedTime(title) {
    return function (target, propKey, descriptor) {
        let originalMethod = descriptor.value;
        descriptor.value = function (...args) {
            let start = new Date();
            let result = originalMethod.apply(this, args);
            let delta = (0, utils_1.getElapsedTime)(start);
            logger_1.logger.info(`${title} completed after ${(delta * .001).toFixed(2)}s`);
            return result;
        };
        return descriptor;
    };
}
exports.logElapsedTime = logElapsedTime;
function logElapsedTimeAsync(title) {
    return function (target, propKey, descriptor) {
        let originalMethod = descriptor.value;
        descriptor.value = async function (...args) {
            let start = new Date();
            try {
                return await originalMethod.apply(this, args);
            }
            finally {
                let delta = (0, utils_1.getElapsedTime)(start);
                logger_1.logger.info(`${title} completed after ${(delta * .001).toFixed(2)}s`);
            }
        };
        return descriptor;
    };
}
exports.logElapsedTimeAsync = logElapsedTimeAsync;
function singleExecutionAsync(alreadyRunningReturnValue) {
    return function (target, propKey, descriptor) {
        let originalMethod = descriptor.value;
        let isRunning = false;
        descriptor.value = async function (...args) {
            if (isRunning) {
                return (0, promiseFactory_1.resolve)(alreadyRunningReturnValue);
            }
            try {
                isRunning = true;
                return await originalMethod.apply(this, args);
            }
            finally {
                isRunning = false;
            }
        };
        return descriptor;
    };
}
exports.singleExecutionAsync = singleExecutionAsync;
function withTimeoutAsync(timeoutMS) {
    return function (target, propKey, descriptor) {
        let originalMethod = descriptor.value;
        descriptor.value = function (...args) {
            return new Promise((resolve, reject) => {
                let timeout = setTimeout(() => reject(`${originalMethod.name} timed out after ${timeoutMS > 1000 ?
                    Math.round(timeoutMS / 1000) : "less than 1"} second(s)`), timeoutMS);
                originalMethod.apply(this, args).then(r => {
                    timeout && clearTimeout(timeout);
                    resolve(r);
                });
            });
        };
        return descriptor;
    };
}
exports.withTimeoutAsync = withTimeoutAsync;
function enumerable(value) {
    return function (target, propertyKey, descriptor) {
        descriptor.enumerable = value;
    };
}
exports.enumerable = enumerable;
function bind(target, propKey, descriptor) {
    return (0, bind_decorator_1.default)(target, propKey, descriptor);
}
exports.bind = bind;
function once(target, propKey, descriptor) {
    let originalMethod = descriptor.value;
    let executed = false;
    let returnValue = undefined;
    descriptor.value = async function (...args) {
        if (!executed) {
            returnValue = originalMethod.apply(this, args);
        }
        return returnValue;
    };
    return descriptor;
}
exports.once = once;
const CACHED_METHODS = Symbol("cached_methods");
function cached(target, propKey, descriptor) {
    let originalMethod = descriptor.value;
    if (!target[CACHED_METHODS]) {
        target[CACHED_METHODS] = [];
    }
    target[CACHED_METHODS].push(propKey);
    descriptor.value = function (...args) {
        let cache = this.cache;
        return cache[propKey] || originalMethod.apply(this, args);
    };
    return descriptor;
}
exports.cached = cached;
function withPrecache() {
    return function (Ctor) {
        return class extends Ctor {
            constructor() {
                super(...arguments);
                this.cache = {};
            }
            async precacheData() {
                const proto = Ctor.prototype;
                const cachedMethods = proto[CACHED_METHODS] ?? [];
                for (const method of cachedMethods) {
                    this.cache[method] = await this[method]();
                }
            }
            purgeCache() {
                const proto = Ctor.prototype;
                const cachedMethods = proto[CACHED_METHODS] ?? [];
                for (const method of cachedMethods) {
                    delete this.cache[method];
                }
            }
        };
    };
}
exports.withPrecache = withPrecache;
