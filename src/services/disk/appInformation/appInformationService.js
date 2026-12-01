"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.appInformationService = void 0;
class AppInformationService {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    get version() {
        return this.behaviour.version;
    }
    get name() {
        return this.behaviour.name;
    }
    get date() {
        return this.behaviour.date;
    }
    get buildInfo() {
        return this.behaviour.buildInfo;
    }
    setTitle(title) {
        return this.behaviour.setTitle(title);
    }
}
exports.appInformationService = new AppInformationService();
