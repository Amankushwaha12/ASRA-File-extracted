"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.diagnostics = void 0;
class Diagnostics {
    get onProgress() {
        return this.behaviour.onProgress;
    }
    get onDone() {
        return this.behaviour.onDone;
    }
    get onCancelRequest() {
        return this.behaviour.onCancelRequest;
    }
    async diagnose() {
        return await this.behaviour.diagnose();
    }
    init(behaviour) {
        this.behaviour = behaviour;
    }
}
exports.diagnostics = new Diagnostics();
