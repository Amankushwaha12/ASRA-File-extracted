"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.shouldShowOutdatedVersionDialog = exports.setRootElementClasses = exports.getSwitchValue = exports.isSwitchOn = exports.ELECTRON_COMMAND_LINE_ARGUMENTS = exports.ALLOWED_EXTERNAL_LINKS = exports.RENDER_DEBOUNCE_MS = exports.CENTRAL_CUSTOM_PROTOCOL = exports.IS_WINDOW_VISIBLE = exports.GET_WINDOW_ID = void 0;
const types_1 = require("./types");
const types_2 = require("../../os/types");
const osService_1 = require("../../os/osService");
const translation_1 = require("../../translation/translation");
const autoupdate_1 = require("../../autoupdate/autoupdate");
exports.GET_WINDOW_ID = "GET_WINDOW_ID";
exports.IS_WINDOW_VISIBLE = "IS_WINDOW_VISIBLE";
exports.CENTRAL_CUSTOM_PROTOCOL = "central-internal";
exports.RENDER_DEBOUNCE_MS = 250;
exports.ALLOWED_EXTERNAL_LINKS = [new RegExp("^https://.{0,15}\\.google\\.co", "i")];
exports.ELECTRON_COMMAND_LINE_ARGUMENTS = {
    [types_1.eCommandLineSwitch.noAutoupdate]: {
        switch: "--no-autoupdate",
        description: "--no-autoupdate flag is set Central will not check for updates, this may prevent Central from functioning correctly.",
        switchType: types_1.eCommandLineSwitchType.flag
    },
    [types_1.eCommandLineSwitch.noStartupValidations]: {
        switch: "--no-startup-validations",
        description: "--no-startup-validations flag is set Central will not run startup validations, this may cause Central to become unstable.",
        switchType: types_1.eCommandLineSwitchType.flag
    },
    [types_1.eCommandLineSwitch.noLoginChallenge]: {
        switch: "--no-login-challenge",
        description: "--no-login-challenge flag is set Central will not show a challenge in the login window, The server will continue to require the challenge.",
        switchType: types_1.eCommandLineSwitchType.flag
    },
    [types_1.eCommandLineSwitch.customRepositories]: {
        switch: "--custom-repositories",
        description: "--custom-repositories will set initial default repositories ',' delimited key=values, e.g 10=300,12=5.",
        switchType: types_1.eCommandLineSwitchType.value
    },
    [types_1.eCommandLineSwitch.diagnosis]: {
        switch: "--diagnosis",
        description: "--diagnosis will run a quick diagnosis report about the current system ",
        switchType: types_1.eCommandLineSwitchType.flag
    }
};
function isSwitchOn(s) {
    return !!process.env[exports.ELECTRON_COMMAND_LINE_ARGUMENTS[s].switch];
}
exports.isSwitchOn = isSwitchOn;
function getSwitchValue(s) {
    return process.env[exports.ELECTRON_COMMAND_LINE_ARGUMENTS[s].switch] ?? "";
}
exports.getSwitchValue = getSwitchValue;
(function staticConstructor() {
    if (process.type === "browser") {
        for (let key of Object.keys(types_1.eCommandLineSwitch)) {
            let commandLineSwitch = exports.ELECTRON_COMMAND_LINE_ARGUMENTS[key];
            if (process.argv.includes(commandLineSwitch.switch)) {
                let value = "true";
                if (commandLineSwitch.switchType !== types_1.eCommandLineSwitchType.flag) {
                    value = process.argv[process.argv.indexOf(commandLineSwitch.switch) + 1] ?? value;
                }
                process.env[commandLineSwitch.switch] = value;
            }
        }
    }
})();
function setRootElementClasses() {
    let rootElement = document.querySelector("body");
    rootElement.classList.toggle(types_2.eOSType[osService_1.osService.osType], true);
    rootElement.classList.toggle("rightToLeft", translation_1.translation.RIGHT_TO_LEFT);
}
exports.setRootElementClasses = setRootElementClasses;
async function shouldShowOutdatedVersionDialog() {
    let updateRequired = false;
    let checkUpdateResult = await autoupdate_1.autoUpdate.checkForUpdate({ autoDownload: false });
    if (checkUpdateResult.success && checkUpdateResult.updateAvailable && !checkUpdateResult.installOnExit) {
        updateRequired = true;
    }
    return updateRequired;
}
exports.shouldShowOutdatedVersionDialog = shouldShowOutdatedVersionDialog;
