"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DialogActionButton = void 0;
const types_1 = require("./types");
const logger_1 = require("../log/logger");
class DialogActionButton {
    constructor(key, closeReason, caption, action, className, keepDialogOpen) {
        this.key = key;
        this.dialogResult = closeReason;
        this.action = action || (() => logger_1.logger.verbose("DialogActionButton::action", types_1.eDialogResult[this.dialogResult]));
        this.caption = caption;
        this.className = className;
        this.keepDialogOpen = keepDialogOpen;
    }
}
exports.DialogActionButton = DialogActionButton;
