"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.themeService = void 0;
class ThemeService {
    init(themeBehaviour, styleOverrideBehaviour) {
        this.themeBehaviour = themeBehaviour;
        this.styleOverrideBehaviour = styleOverrideBehaviour;
    }
    current() {
        return this.themeBehaviour.current();
    }
    get onChange() {
        return this.themeBehaviour.onChange;
    }
    setStyleOverrides(value) {
        this.styleOverrideBehaviour.setStyleOverrides(value);
    }
}
exports.themeService = new ThemeService();
