"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appProgressReporter = void 0;
class AppProgressReporter {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    get onCancelRequest() {
        return this.behaviour.onCancelRequest;
    }
    get onDone() {
        return this.behaviour.onDone;
    }
    get onProgress() {
        return this.behaviour.onProgress;
    }
}
exports.appProgressReporter = new AppProgressReporter();
