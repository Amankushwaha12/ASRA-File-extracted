"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userSettings = void 0;
const utils_1 = require("../../utils");
class UserSettings {
    constructor() {
        (0, utils_1.globalize)(this);
    }
    init(behaviour) {
        this.behaviour = behaviour;
    }
    get advancedMode() {
        return this.behaviour.advancedMode;
    }
    get adminMode() {
        return this.behaviour.adminMode;
    }
    get autoUpdate() {
        return this.behaviour.autoUpdate;
    }
    get recentlyUsed() {
        return this.behaviour.recentlyUsed;
    }
    get eula() {
        return this.behaviour.eula;
    }
    get installation() {
        return this.behaviour.installation;
    }
    get log() {
        return this.behaviour.log;
    }
    get theme() {
        return this.behaviour.theme;
    }
    get permissionFixer() {
        return this.behaviour.permissionFixer;
    }
    get systemId() {
        return this.behaviour.systemId;
    }
    get tours() {
        return this.behaviour.tours;
    }
    get userInterface() {
        return this.behaviour.userInterface;
    }
    get promotion() {
        return this.behaviour.promotion;
    }
    get automation() {
        return this.behaviour.automation;
    }
    update(newValues) {
        return this.behaviour.update(newValues);
    }
    get onChange() {
        return this.behaviour.onChange;
    }
    get defaults() {
        return this.behaviour.defaults;
    }
}
exports.userSettings = new UserSettings();
