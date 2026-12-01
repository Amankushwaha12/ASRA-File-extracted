"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.eInstallationState = void 0;
const React = __importStar(require("react"));
const react_1 = require("react");
const types_1 = require("../../services/dialog/types");
const elevatedProcess_1 = require("../../services/externalProcess/elevatedProcess");
const translation_1 = require("../../services/translation/translation");
const externalLink_1 = require("../shared/links/externalLink");
const imageIcon_1 = require("../shared/icons/imageIcon");
var eInstallationState;
(function (eInstallationState) {
    eInstallationState[eInstallationState["pre"] = 0] = "pre";
    eInstallationState[eInstallationState["installing"] = 1] = "installing";
    eInstallationState[eInstallationState["error"] = 2] = "error";
})(eInstallationState || (exports.eInstallationState = eInstallationState = {}));
const RosettaNotInstalled = (props) => {
    const [installationState, updateInstallationState] = (0, react_1.useState)(eInstallationState.pre);
    let messageText = translation_1.translation.VALIDATION__ROSETTA_MISSING__MESSAGE;
    let messageTitle = translation_1.translation.VALIDATION__ROSETTA_MISSING__TITLE;
    let rosettaInstallationErrorMessage = "";
    if (installationState === eInstallationState.error) {
        messageText = translation_1.translation.VALIDATION__ROSETTA_INSTALLING_FAILED__MESSAGE;
        messageTitle = translation_1.translation.VALIDATION__ROSETTA_INSTALLING_FAILED__TITLE;
    }
    else if (installationState === eInstallationState.installing) {
        messageText = translation_1.translation.VALIDATION__ROSETTA_INSTALLING__MESSAGE;
        messageTitle = "";
    }
    let ariaDescribedBy = "rosettaNeeded";
    return React.createElement(React.Fragment, null,
        React.createElement(imageIcon_1.MemoizedIcon, { imageUri: "dialogs/notice.svg", key: "icon" }),
        React.createElement("label", { className: "title", key: "title", id: "rosettaNeededTitle" }, messageTitle),
        React.createElement("label", { className: "message", key: "message", title: "text title", id: ariaDescribedBy }, messageText),
        installationState === eInstallationState.pre &&
            React.createElement(externalLink_1.MemoizedExternalLink, { className: "learnMore", description: translation_1.translation.VALIDATION__ROSETTA_INSTALLING_LEARN_MORE, uri: "https://support.apple.com/en-us/HT211861" }),
        React.createElement("div", { className: "actions", key: "actions" },
            installationState === eInstallationState.pre && React.createElement(React.Fragment, null,
                React.createElement("button", { type: "button", className: "nondescript", onClick: _e => props.close({
                        resultType: types_1.eDialogResult.cancel, resultObject: { error: translation_1.translation.VALIDATION__USER_ABORTED }
                    }) }, translation_1.translation.VALIDATION__ROSETTA_MISSING__VALIDATION__ABORT_BUTTON),
                React.createElement("button", { "aria-describedby": ariaDescribedBy, autoFocus: true, className: "installRosetta", onClick: async () => {
                        rosettaInstallationErrorMessage = await onClick(updateInstallationState, props);
                    } }, translation_1.translation.VALIDATION__ROSETTA_MISSING__VALIDATION__INSTALL_AND_CONTINUE)),
            installationState === eInstallationState.error &&
                React.createElement("button", { className: "installRosetta", onClick: () => {
                        props.close({ resultType: types_1.eDialogResult.error, resultObject: { error: rosettaInstallationErrorMessage } });
                    } }, "Close ")));
};
async function onClick(updateButtonState, props) {
    updateButtonState(eInstallationState.installing);
    let errorMessage = await installRosetta();
    if (errorMessage !== "") {
        updateButtonState(eInstallationState.error);
        return errorMessage;
    }
    else {
        props.close({ resultType: types_1.eDialogResult.ok, resultObject: {} });
    }
    return errorMessage;
}
async function installRosetta() {
    return await elevatedProcess_1.elevatedProcess.start("/usr/sbin/softwareupdate --install-rosetta --agree-to-license ");
}
exports.default = RosettaNotInstalled;
