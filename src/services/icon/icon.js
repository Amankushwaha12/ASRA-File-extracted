"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.icon = void 0;
class Icon {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    setWavesIconToFolder(folder) {
        return this.behaviour.setWavesIconToFolder(folder);
    }
}
exports.icon = new Icon();
