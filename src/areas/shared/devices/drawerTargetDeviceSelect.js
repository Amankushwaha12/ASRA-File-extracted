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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
exports.DrawerTargetDeviceSelect = exports.NOT_READ_ONLY_DEVICE_FILTER = void 0;
const React = __importStar(require("react"));
const types_1 = require("../../../services/devices/types");
const devicesService_1 = require("../../../services/devices/devicesService");
const componentDecorators_1 = require("../componentDecorators");
const common_1 = require("../../../session/common");
const translation_1 = require("../../../services/translation/translation");
const roundedCheckbox_1 = require("../controls/roundedCheckbox");
const common_2 = require("../common");
const utils_1 = require("../../../services/utils");
const common_3 = require("../../licenses/common");
const decorators_1 = require("../../../services/decorators/decorators");
const sessionContext_1 = require("../../contexts/sessionContext");
const deviceIcon_1 = __importDefault(require("./deviceIcon"));
const NOT_READ_ONLY_DEVICE_FILTER = (device) => device.status !== types_1.eDeviceStatus.readonly;
exports.NOT_READ_ONLY_DEVICE_FILTER = NOT_READ_ONLY_DEVICE_FILTER;
class DrawerTargetDeviceSelect extends React.Component {
    constructor(props) {
        super(props);
        this.id = DrawerTargetDeviceSelect.sId++;
    }
    componentDidMount() {
        devicesService_1.devicesService.onDeviceRenamed.subscribe(this.onDeviceRename);
    }
    componentWillUnmount() {
        devicesService_1.devicesService.onDeviceRenamed.unsubscribe(this.onDeviceRename);
    }
    render() {
        let filter = this.props.deviceFilter || exports.NOT_READ_ONLY_DEVICE_FILTER;
        let devices = devicesService_1.devicesService.physicalDevices.filter(filter);
        if (this.props.showCloudDevice) {
            devices.push(common_1.CLOUD_DEVICE);
        }
        let deviceNickNamesMap = this.getDeviceNickNames(devices);
        let selectedDeviceNickName = deviceNickNamesMap.get(this.props.selectedDeviceID) || "";
        let buttonTitle = this.context.showTargetDevices ? translation_1.translation.DEVICES__DRAWER__HIDE_TARGET_DEVICE_TITLE : translation_1.translation.DEVICES__DRAWER__CHANGE_TARGET_DEVICE_TITLE;
        let buttonLabel = this.context.showTargetDevices ? (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__TARGET_DEVICE_TITLE__ACCESSIBILITY, selectedDeviceNickName, translation_1.translation.GENERAL__EXPANDED_TITLE__ACCESSIBILITY)
            : (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__TARGET_DEVICE_TITLE__ACCESSIBILITY, selectedDeviceNickName, translation_1.translation.GENERAL__COLLAPSED_TITLE__ACCESSIBILITY);
        let targetID = `lblTarget${this.id}`;
        return React.createElement("div", { className: "field targetList" },
            React.createElement("label", { className: "title" },
                React.createElement("label", { className: "message", id: targetID, "aria-hidden": true },
                    translation_1.translation.PRODUCTS__PRODUCTS_DRAWER__LICENSE_TARGET_TITLE,
                    ":"),
                React.createElement("label", { className: "nickname", "aria-hidden": true }, selectedDeviceNickName),
                React.createElement("button", { className: "change nondescript focusListItem", onClick: e => this.onChangeClick(e), tabIndex: common_2.TAB_INDEX_AUTO, "data-name": buttonLabel, "aria-label": buttonLabel }, buttonTitle)),
            this.context.showTargetDevices && React.createElement("div", { className: "targetDeviceList", role: "radiogroup" },
                devices.map(device => this.renderDevice(device, deviceNickNamesMap)),
                (this.props.showDontActivate || this.props.showDontDeactivate) && this.renderNoTargetDevice(deviceNickNamesMap),
                this.props.children));
    }
    renderDevice(device, deviceNickNames) {
        let selected = this.props.selectedDeviceID === device.id;
        let classNames = ["targetDevice", selected ? "selected" : ""].join(" ");
        let nickName = deviceNickNames.get(device.id);
        let ariaLabel = (0, utils_1.stringFormat)(translation_1.translation.DEVICES__TARGET_DEVICE_TITLE__ACCESSIBILITY, nickName, common_3.DEVICE_TYPE_NAMES_HELPER[device.type]);
        let accessibility = { label: ariaLabel };
        return React.createElement(roundedCheckbox_1.RoundedCheckbox, { key: device.id, className: classNames, onClick: e => this.onDeviceClick(e, device), checked: selected, isRadioButton: true, accessibility: accessibility, focus: common_2.FOCUSABLE },
            React.createElement(deviceIcon_1.default, { disabled: true, deviceType: device.type }),
            React.createElement("span", { className: "nickname", "aria-hidden": true, title: nickName }, nickName));
    }
    renderNoTargetDevice(deviceNickNames) {
        let selected = !this.props.selectedDeviceID;
        let classNames = ["targetDevice", selected ? "selected" : ""].join(" ");
        let title = deviceNickNames.get(common_1.DUMMY_DEVICE.id) || this.getNoTargetDeviceCaption();
        let accessibility = { label: title };
        return React.createElement(roundedCheckbox_1.RoundedCheckbox, { key: "renderNoTargetDevice", className: classNames, onClick: e => this.onDeviceClick(e, null), checked: selected, isRadioButton: true, accessibility: accessibility, focus: common_2.FOCUSABLE, caption: title, disabled: this.props.disableDontActivate });
    }
    onDeviceClick(_, device) {
        this.props.onClick(device);
    }
    getDeviceNickNames(devices) {
        let result = new Map();
        for (let device of devices) {
            if (device.id === common_1.CLOUD_DEVICE.id) {
                result.set(device.id, translation_1.translation.DEVICES__DRAWER__SEND_TO_MY_CLOUD_TITLE);
            }
            else {
                result.set(device.id, devicesService_1.devicesService.getDeviceNickname(device));
            }
        }
        result.set(common_1.DUMMY_DEVICE.id, this.getNoTargetDeviceCaption());
        return result;
    }
    getNoTargetDeviceCaption() {
        return this.props.showDontDeactivate ? translation_1.translation.DEVICES__DRAWER__DONT_DEACTIVATE__TITLE : translation_1.translation.DEVICES__DRAWER__DONT_ACTIVATE__TITLE;
    }
    onChangeClick(_) {
        this.context.setShowTargetDevices(!this.context.showTargetDevices);
    }
    onDeviceRename() {
        this.setState({ ...this.state });
    }
}
exports.DrawerTargetDeviceSelect = DrawerTargetDeviceSelect;
DrawerTargetDeviceSelect.sId = 0;
DrawerTargetDeviceSelect.contextType = sessionContext_1.SessionContext;
__decorate([
    componentDecorators_1.stopEvent
], DrawerTargetDeviceSelect.prototype, "onDeviceClick", null);
__decorate([
    componentDecorators_1.stopEvent
], DrawerTargetDeviceSelect.prototype, "onChangeClick", null);
__decorate([
    decorators_1.bind
], DrawerTargetDeviceSelect.prototype, "onDeviceRename", null);
