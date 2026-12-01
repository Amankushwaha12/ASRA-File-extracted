"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainTheme = void 0;
const common_1 = require("./common");
const common_2 = require("../../async/bridge/common");
const types_1 = require("../types");
const electronMainPromiseBridge_1 = require("../../async/bridge/electronMainPromiseBridge");
const electron_1 = require("electron");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const eventHandler_1 = require("../../async/eventHandler");
const userSettings_1 = require("../../configuration/user/userSettings");
class ElectronMainTheme {
    constructor() {
        this.onChange = new eventHandler_1.EventHandler();
        this.getThemeBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.THEME_GET, () => this.current());
        this.onChangeEventBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.THEME_ON_CHANGE);
        this.onChange.subscribe(newTheme => this.onChangeEventBridge.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, newTheme));
        electron_1.nativeTheme.on("updated", () => this.onChangeTheme());
    }
    current() {
        let theme = ElectronMainTheme.getCurrentOSTheme();
        if ([types_1.eThemeCategory.dark, types_1.eThemeCategory.light].includes(userSettings_1.userSettings.theme.themeCategory)) {
            theme = userSettings_1.userSettings.theme.themeCategory;
        }
        return Promise.resolve(theme);
    }
    static getCurrentOSTheme() {
        return electron_1.nativeTheme.shouldUseDarkColors ? types_1.eThemeCategory.dark : types_1.eThemeCategory.light;
    }
    async onChangeTheme() {
        if ([types_1.eThemeCategory.dark, types_1.eThemeCategory.light].includes(userSettings_1.userSettings.theme.themeCategory)) {
            return;
        }
        this.onChange.notify(ElectronMainTheme.getCurrentOSTheme());
    }
}
exports.ElectronMainTheme = ElectronMainTheme;
