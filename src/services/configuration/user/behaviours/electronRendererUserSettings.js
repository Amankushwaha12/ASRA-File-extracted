"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererUserSettings = void 0;
const electronRendererPromiseBridge_1 = require("../../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("./common");
const electronRendererEventBridge_1 = require("../../../async/bridge/electronRendererEventBridge");
const eventHandler_1 = require("../../../async/eventHandler");
class ElectronRendererUserSettings {
    constructor(windowListenerID) {
        this.updateRequestBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.USER_SETTINGS_UPDATE);
        this.onChangeEventBridge = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.USER_SETTINGS_ON_CHANGE);
        this.onChangeEventBridge.subscribe(d => this.handleChange(d));
        this.onChange = new eventHandler_1.RetroactiveEventHandler();
    }
    async init() {
        let data = await (new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.USER_SETTINGS_GET_INITIAL_VALUES)).send();
        this.defaultSettings = data.default;
        this.currentSettings = data.current;
    }
    get eula() {
        return this.currentSettings.eula;
    }
    get recentlyUsed() {
        return this.currentSettings.recentlyUsed;
    }
    get log() {
        return this.currentSettings.log;
    }
    get theme() {
        return this.currentSettings.theme;
    }
    get autoUpdate() {
        return this.currentSettings.autoUpdate;
    }
    get installation() {
        return this.currentSettings.installation;
    }
    get userInterface() {
        return this.currentSettings.userInterface;
    }
    get advancedMode() {
        return this.currentSettings.advancedMode;
    }
    get adminMode() {
        return this.currentSettings.adminMode;
    }
    get permissionFixer() {
        return this.currentSettings.permissionFixer;
    }
    get systemId() {
        return this.currentSettings.systemId;
    }
    get tours() {
        return this.currentSettings.tours;
    }
    get promotion() {
        return this.currentSettings.promotion;
    }
    get automation() {
        return this.currentSettings.automation;
    }
    update(newValues) {
        this.currentSettings = { ...this.currentSettings, ...newValues };
        return this.updateRequestBridge.send(newValues);
    }
    handleChange(newUserSettings) {
        this.currentSettings = newUserSettings;
        this.onChange.notify(newUserSettings);
    }
    get defaults() {
        return this.defaultSettings;
    }
}
exports.ElectronRendererUserSettings = ElectronRendererUserSettings;
