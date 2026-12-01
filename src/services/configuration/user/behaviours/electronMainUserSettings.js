"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainUserSettings = void 0;
const lodash_1 = require("lodash");
const eventHandler_1 = require("../../../async/eventHandler");
const logger_1 = require("../../../log/logger");
const utils_1 = require("../../../utils");
const electronMainPromiseBridge_1 = require("../../../async/bridge/electronMainPromiseBridge");
const common_1 = require("./common");
const promiseFactory_1 = require("../../../async/promiseFactory");
const electronMainEventBridge_1 = require("../../../async/bridge/electronMainEventBridge");
const common_2 = require("../../../async/bridge/common");
const common_3 = require("../common");
const default_1 = require("../default");
class ElectronMainUserSettings {
    constructor() {
        this.onChange = new eventHandler_1.EventHandler();
        this.getInitialValuesRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.USER_SETTINGS_GET_INITIAL_VALUES, () => (0, promiseFactory_1.resolve)({
            current: this.currentSettings,
            default: this.defaultSettings
        }));
        this.onChangeEventBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.USER_SETTINGS_ON_CHANGE);
        this.onChange.subscribe(newSettings => this.onChangeEventBridge.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, newSettings));
        this.updateRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.USER_SETTINGS_UPDATE, (window, data) => this.update(data));
    }
    get eula() {
        return this.currentSettings.eula;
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
    get recentlyUsed() {
        return this.currentSettings.recentlyUsed;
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
    async init(persistenceBehaviour) {
        this.persistenceBehaviour = persistenceBehaviour;
        this.defaultSettings = (0, lodash_1.cloneDeep)(default_1.DEFAULT_USER_SETTINGS);
        let savedSettings = this.persistenceBehaviour.loadSync(common_3.USER_SETTINGS_ENTRY) || {};
        this.currentSettings = (0, utils_1.merge)(this.defaultSettings, savedSettings);
        this.onChange.notify(this.currentSettings);
        logger_1.logger.verbose("UserSettings:: settings loaded");
    }
    save() {
        let delta = (0, utils_1.diff)(this.defaultSettings, this.currentSettings);
        this.persistenceBehaviour.saveSync(common_3.USER_SETTINGS_ENTRY, delta || {});
        this.onChange.notify(this.currentSettings);
    }
    get defaults() {
        return this.defaultSettings;
    }
    update(data) {
        this.currentSettings = { ...this.currentSettings, ...data };
        this.save();
        return (0, promiseFactory_1.resolve)(true);
    }
}
exports.ElectronMainUserSettings = ElectronMainUserSettings;
