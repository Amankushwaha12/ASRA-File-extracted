"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.openExternal = void 0;
class OpenExternal {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    open(uri) {
        return this.behaviour.open(uri);
    }
    browse(path) {
        return this.behaviour.browse(path);
    }
    openFile(path) {
        return this.behaviour.openFile(path);
    }
}
exports.openExternal = new OpenExternal();
