"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.externalDevices = void 0;
class ExternalDevices {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    get onDevicesChanged() {
        return this.behaviour.onDevicesChanged;
    }
}
exports.externalDevices = new ExternalDevices();
