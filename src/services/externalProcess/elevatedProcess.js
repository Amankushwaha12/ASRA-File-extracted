"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.elevatedProcess = exports.ElevatedProcess = void 0;
class ElevatedProcess {
    constructor(ignoreStdError = false) {
        this.ignoreStdError = ignoreStdError;
    }
    init(behaviour) {
        this.behaviour = behaviour;
    }
    start(command) {
        return this.behaviour.start(command);
    }
}
exports.ElevatedProcess = ElevatedProcess;
exports.elevatedProcess = new ElevatedProcess();
