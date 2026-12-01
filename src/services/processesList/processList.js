"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processList = void 0;
class ProcessList {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    getProcesses() {
        return this.behaviour.getProcesses();
    }
}
exports.processList = new ProcessList();
