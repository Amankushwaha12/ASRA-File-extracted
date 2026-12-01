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
const React = __importStar(require("react"));
const selectionList_1 = require("../../shared/list/selectionList");
const translation_1 = require("../../../services/translation/translation");
const types_1 = require("../types");
const utils_1 = require("../../../services/utils");
const types_2 = require("../../../services/configuration/user/types");
const AdminActionsSelectionList = (props) => {
    let captionsForAction = [translation_1.translation.INCLUDE_REMOTE_LICENSE_CONFIRM, translation_1.translation.INCLUDE_REMOTE_LICENSE_CANCEL];
    let executionOptions = [true, false].map((action, i) => {
        return {
            value: action,
            selected: props.shouldExecute === action,
            caption: captionsForAction[i],
            accessibility: { label: captionsForAction[i] }
        };
    });
    let remoteAssistanceCaptions = [translation_1.translation.INSTALL_LOCALLY, translation_1.translation.INSTALL_REMOTELY];
    let remoteAssistanceOptions = [types_1.eSoftwareInstallOptions.install, types_1.eSoftwareInstallOptions.installRemotely].map((action, i) => {
        return {
            value: action,
            selected: props.installationType === action || props.installationType === types_1.eSoftwareInstallOptions.licensesOnly && action === types_1.eSoftwareInstallOptions.install,
            caption: remoteAssistanceCaptions[i],
            accessibility: { label: remoteAssistanceCaptions[i].toString() }
        };
    });
    let timeoutValues = [
        { value: 60, units: types_2.eAdminLinkTimeoutUnit.minutes },
        { value: 24, units: types_2.eAdminLinkTimeoutUnit.hours },
        { value: 0, units: types_2.eAdminLinkTimeoutUnit.noTimeout }
    ];
    let timeoutUnitText = new Map([
        [types_2.eAdminLinkTimeoutUnit.minutes, translation_1.translation.REMOTE_ASSISTANCE_LINK_TIMEOUT__MINUTES],
        [types_2.eAdminLinkTimeoutUnit.hours, translation_1.translation.REMOTE_ASSISTANCE_LINK_TIMEOUT__HOURS],
        [types_2.eAdminLinkTimeoutUnit.noTimeout, translation_1.translation.REMOTE_ASSISTANCE_LINK_TIMEOUT__UNLIMITED]
    ]);
    let timeoutOptions = timeoutValues.map((timeout) => {
        let caption = (0, utils_1.stringFormat)(timeoutUnitText.get(timeout.units), timeout.value.toString());
        return {
            value: timeout,
            selected: props.timeoutValue.value === timeout.value && props.timeoutValue.units === timeout.units,
            caption,
            accessibility: { label: caption }
        };
    });
    return React.createElement(React.Fragment, null,
        React.createElement("div", { key: "adminOptions", className: "field list radio " },
            React.createElement("label", null, translation_1.translation.REMOTE_ASSISTANCE_SELECTION_TITLE),
            React.createElement(selectionList_1.SelectionList, { items: remoteAssistanceOptions, showCheckboxes: true, onSelectionChanged: item => props.onChangedInstallationAction(item.value) })),
        props.installationType === types_1.eSoftwareInstallOptions.installRemotely &&
            React.createElement("div", { key: "activationOptions2", className: "field list radio " },
                React.createElement("label", null, translation_1.translation.SHOULD_EXECUTE_IMMEDIATELY),
                React.createElement(selectionList_1.SelectionList, { items: executionOptions, showCheckboxes: true, onSelectionChanged: item => props.onChangeExecuteStatus(item.value) })),
        props.installationType === types_1.eSoftwareInstallOptions.installRemotely &&
            React.createElement("div", { key: "timeoutOptions", className: "field list radio " },
                React.createElement("label", null, translation_1.translation.LINK_VALID_FOR),
                React.createElement(selectionList_1.SelectionList, { items: timeoutOptions, showCheckboxes: true, onSelectionChanged: item => props.onChangeTimeoutValue(item.value) })),
        props.children);
};
exports.default = AdminActionsSelectionList;
