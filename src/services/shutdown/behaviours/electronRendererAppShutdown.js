"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererAppShutdown = void 0;
class ElectronRendererAppShutdown {
    constructor() {
        this.handlers = [];
    }
    isShutDownAllowed() {
        let result = true;
        for (let handler of this.handlers) {
            result = handler();
            if (!result) {
                break;
            }
        }
        return result;
    }
    register(handler) {
        this.handlers.push(handler);
    }
    unregister(handler) {
        for (let i in this.handlers) {
            let curHandler = this.handlers[i];
            if (curHandler === handler) {
                this.handlers.splice(0, 1);
            }
        }
    }
}
exports.ElectronRendererAppShutdown = ElectronRendererAppShutdown;
