"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.stopEvent = void 0;
function stopEvent(target, propKey, descriptor) {
    let originalMethod = descriptor.value;
    descriptor.value = function (...args) {
        let result = originalMethod.apply(this, args);
        if (args.length > 0) {
            let expectedEventArgs = args[0];
            expectedEventArgs.preventDefault();
            expectedEventArgs.stopPropagation();
        }
        return result;
    };
    return descriptor;
}
exports.stopEvent = stopEvent;
