"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.windowSettings = exports.UNSET = void 0;
const electron_1 = require("electron");
const lodash_1 = require("lodash");
const logger_1 = require("../../log/logger");
exports.UNSET = -1;
class WindowSettings {
    constructor() {
        this.throttleMS = 250;
        this.window = null;
        this.defaults = {
            width: 1250,
            height: 900,
            x: exports.UNSET,
            y: exports.UNSET
        };
        this.minimum = { ...this.defaults, width: 1250, height: 768 };
        this.onWindowMoveOrResize = (0, lodash_1.throttle)(this.onWindowMoveOrResize, this.throttleMS).bind(this);
    }
    async init(persistenceBehaviour) {
        this.persistenceBehaviour = persistenceBehaviour;
        try {
            let savedSettings = this.persistenceBehaviour.loadSync(this.constructor.name);
            this.innerFields = { ...this.defaults, ...savedSettings };
            logger_1.logger.verbose("WindowSettings::init loaded", this.innerFields);
            return true;
        }
        catch (e) {
            this.innerFields = { ...this.defaults };
            return false;
        }
    }
    get width() {
        return this.innerFields.width;
    }
    get height() {
        return this.innerFields.height;
    }
    get x() {
        return this.innerFields.x;
    }
    get y() {
        return this.innerFields.y;
    }
    save(newSettings) {
        this.persistenceBehaviour.saveSync(this.constructor.name, newSettings);
        this.innerFields = { ...newSettings };
    }
    isDefault() {
        return this.width === this.defaults.width &&
            this.height === this.defaults.height &&
            this.x === this.defaults.x &&
            this.y === this.defaults.y;
    }
    handleWindow(window) {
        if (!window) {
            return;
        }
        this.window = window;
        this.setWindowDimensions();
        this.window.on("resize", this.onWindowMoveOrResize);
        this.window.on("move", this.onWindowMoveOrResize);
        this.window.once("close", () => window.removeListener("resize", this.onWindowMoveOrResize));
    }
    onWindowMoveOrResize() {
        if (!this.window) {
            return;
        }
        this.updateSettings();
    }
    updateSettings() {
        if (!this.window || this.window.isFullScreen()) {
            return;
        }
        let bounds = this.window.getBounds();
        let position = this.window.getPosition();
        let x = position.length > 1 ? position[0] : exports.UNSET;
        let y = position.length > 1 ? position[1] : exports.UNSET;
        this.save({ width: bounds.width, height: bounds.height, x: x, y: y });
    }
    isOnScreen(width, height) {
        if (this.x === exports.UNSET || this.y === exports.UNSET) {
            return false;
        }
        return !((this.x >= width) ||
            (this.x + this.width < 0) ||
            (this.y >= height) ||
            (this.y + this.height < 0));
    }
    setWindowDimensions() {
        if (!this.window || this.isDefault()) {
            return;
        }
        let bounds = this.window.getBounds();
        let whichScreen = electron_1.screen.getDisplayNearestPoint({ x: bounds.x, y: bounds.y });
        try {
            let position = this.window.getPosition();
            let x = this.x;
            let y = this.y;
            let width = Math.max(this.minimum.width, this.width);
            let height = Math.max(this.minimum.height, this.height);
            try {
                let whichScreen = electron_1.screen.getDisplayNearestPoint({ x: bounds.x, y: bounds.y });
                width = Math.max(width, Math.round(whichScreen.workArea.width * .3));
                height = Math.max(height, Math.round(whichScreen.workArea.height * .3));
            }
            catch {
                logger_1.logger.warn("WindowSettings::setWindowDimensions Failed to get screen dimensions");
            }
            if (this.isOnScreen(whichScreen.workArea.width, whichScreen.workArea.height)) {
                this.window.setPosition(x, y);
            }
            else {
                x = position.length > 1 ? position[0] : exports.UNSET;
                y = position.length > 1 ? position[1] : exports.UNSET;
            }
            this.save({
                width: width,
                height: height,
                x: x,
                y: y
            });
            this.window.setSize(this.width, this.height);
        }
        catch (e) {
            logger_1.logger.warn("WindowSettings::setWindowDimensions failed");
        }
    }
}
exports.windowSettings = new WindowSettings();
