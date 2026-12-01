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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const React = __importStar(require("react"));
const devicesService_1 = require("../../../../services/devices/devicesService");
const translation_1 = require("../../../../services/translation/translation");
const common_1 = require("../../../../session/common");
const deviceIcon_1 = __importDefault(require("../../../shared/devices/deviceIcon"));
const LicenseLocation = (props) => {
    let deviceNickname = devicesService_1.devicesService.getDeviceNickname({
        id: props.licenseMetadata.deviceID, name: props.licenseMetadata.deviceNickname
    });
    return React.createElement("div", { className: "licenseLocation", title: props.licenseMetadata.deviceNickname, "aria-hidden": true },
        React.createElement(deviceIcon_1.default, { deviceType: props.licenseMetadata.deviceType, disabled: true }),
        React.createElement("label", { className: "deviceName" }, (props.licenseMetadata.deviceID === common_1.CLOUD_DEVICE.id)
            ? translation_1.translation.DEVICES__LIST_TITLE__MY_LICENSE_ACCOUNT
            : deviceNickname));
};
exports.default = LicenseLocation;
