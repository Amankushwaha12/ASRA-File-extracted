"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getErrorDialogTitle = exports.showDialogWithButtons = exports.showErrorDialogAndExitCentral = void 0;
const electron_1 = require("electron");
function showErrorDialogAndExitCentral(errorMessage) {
    electron_1.dialog.showErrorBox(getErrorDialogTitle(), errorMessage ||
        `${electron_1.app.name} has encountered a critical error, if the problem continue please contact Waves Tech Support`);
    electron_1.app.quit();
}
exports.showErrorDialogAndExitCentral = showErrorDialogAndExitCentral;
function showDialogWithButtons(title, message, buttonCaptions, defaultButtonID) {
    return new Promise((resolve, reject) => setImmediate(() => electron_1.dialog.showMessageBox({
        type: "question",
        message: title,
        detail: !!message ? message : undefined,
        buttons: buttonCaptions,
        defaultId: defaultButtonID
    }).then(dr => resolve(dr.response)).catch(e => reject(e))));
}
exports.showDialogWithButtons = showDialogWithButtons;
function getErrorDialogTitle() {
    return `${electron_1.app.name} has run into some issues`;
}
exports.getErrorDialogTitle = getErrorDialogTitle;
