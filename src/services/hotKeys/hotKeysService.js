"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hotKeysService = void 0;
class HotKeysService {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    start() {
        this.behaviour.start();
    }
    stop() {
        this.behaviour.stop();
    }
}
exports.hotKeysService = new HotKeysService();
