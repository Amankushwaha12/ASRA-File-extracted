"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeCancellable = exports.first = exports.whenAll = exports.reject = exports.resolve = exports.promisify = void 0;
const util_1 = require("util");
const eventHandler_1 = require("./eventHandler");
function promisify(fn) {
    return (0, util_1.promisify)(fn);
}
exports.promisify = promisify;
function resolve(value) {
    return Promise.resolve(value);
}
exports.resolve = resolve;
function reject(value) {
    return Promise.reject(value);
}
exports.reject = reject;
function whenAll(promises) {
    let arr = Array.isArray(promises) ? promises : [promises];
    return Promise.all(arr);
}
exports.whenAll = whenAll;
function first(promises) {
    let arr = Array.isArray(promises) ? promises : [promises];
    return Promise.race(arr);
}
exports.first = first;
function makeCancellable(promise) {
    let cancelListener = new eventHandler_1.EventHandler();
    let result = new Promise((resolve, reject) => {
        cancelListener.subscribe(() => {
            cancelListener.unsubscribeAll();
            reject("Cancelled");
        });
        promise.then(r => resolve(r)).catch(e => reject(e)).finally(() => cancelListener.unsubscribeAll());
    });
    result.cancel = () => cancelListener.notify(true);
    return result;
}
exports.makeCancellable = makeCancellable;
