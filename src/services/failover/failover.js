"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.failover = void 0;
class Failover {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    isSplashScreenAlive() {
        return this.behaviour.isSplashScreenAlive();
    }
    isRendererAlive() {
        return this.behaviour.isRendererAlive();
    }
}
exports.failover = new Failover();
