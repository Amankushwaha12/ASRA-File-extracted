"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shellProcess = void 0;
class ShellProcess {
    init(executeBehaviour, liveBehaviour) {
        this.executeBehaviour = executeBehaviour;
        this.liveBehaviour = liveBehaviour;
    }
    start(command) {
        return this.executeBehaviour.start(command);
    }
    live(command, parser, ...args) {
        return this.liveBehaviour.live(command, parser, ...args);
    }
}
exports.shellProcess = new ShellProcess();
