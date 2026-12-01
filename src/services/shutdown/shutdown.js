"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shutdownService = void 0;
class ShutdownService {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    isShutDownAllowed() {
        return this.behaviour.isShutDownAllowed();
    }
    register(handler) {
        this.behaviour.register(handler);
    }
    unregister(handler) {
        this.behaviour.unregister(handler);
    }
}
exports.shutdownService = new ShutdownService();
