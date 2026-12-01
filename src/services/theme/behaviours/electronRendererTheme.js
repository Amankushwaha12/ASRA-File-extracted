"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererTheme = void 0;
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("./common");
const eventHandler_1 = require("../../async/eventHandler");
const electronRendererEventBridge_1 = require("../../async/bridge/electronRendererEventBridge");
const userSettings_1 = require("../../configuration/user/userSettings");
const themeService_1 = require("../themeService");
class ElectronRendererTheme {
    constructor(windowListenerID) {
        this.getThemeBridge = new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.THEME_GET);
        this.onChangeEventBridge = new electronRendererEventBridge_1.ElectronRendererEventBridge(windowListenerID, common_1.THEME_ON_CHANGE);
        this.onChange = new eventHandler_1.EventHandler();
        this.onChangeEventBridge.subscribe(newTheme => this.onChange.notify(newTheme));
        userSettings_1.userSettings.onChange.subscribe(async () => this.onChange.notify(await themeService_1.themeService.current()));
    }
    current() {
        return this.getThemeBridge.send();
    }
}
exports.ElectronRendererTheme = ElectronRendererTheme;
