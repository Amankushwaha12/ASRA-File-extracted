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
const drawerTargetDeviceSelect_1 = require("../../shared/devices/drawerTargetDeviceSelect");
const settingsFormComboDialog_1 = require("../components/settingsFormComboDialog");
const devicesService_1 = require("../../../services/devices/devicesService");
const userSettings_1 = require("../../../services/configuration/user/userSettings");
const translation_1 = require("../../../services/translation/translation");
const SettingsTargetDevice = (props) => {
    let filter = drawerTargetDeviceSelect_1.NOT_READ_ONLY_DEVICE_FILTER;
    let options = [];
    let selectedIndex = undefined;
    let subCaption = "";
    devicesService_1.devicesService.physicalDevices.filter(filter).forEach((device, index) => {
        let caption = devicesService_1.devicesService.getDeviceNickname(device);
        let selected = userSettings_1.userSettings.installation.licenseDevice === device.id;
        if (selected) {
            selectedIndex = index;
            subCaption = caption;
        }
        options.push({
            value: device.id,
            caption: caption,
            selected: selected
        });
    });
    return React.createElement(settingsFormComboDialog_1.SettingsFormComboDialog, { caption: props.caption, options: options, tooltip: translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__SET_THIS_DEVICE_AS_DEFAULT_TOOLTIP, placeHolder: `${translation_1.translation.SETTINGS__SELECT_AN_OPTION__TITLE}:`, selectedIndex: selectedIndex, accessibility: { label: translation_1.translation.SETTINGS__DEFAULT_LICENSE_DEVICE_TITLE }, onChanged: item => props.onDeviceChanged(item[0]) });
};
exports.default = SettingsTargetDevice;
