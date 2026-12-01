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
exports.Device = void 0;
const React = __importStar(require("react"));
const classnames_1 = __importDefault(require("classnames"));
const types_1 = require("./types");
const componentDecorators_1 = require("../shared/componentDecorators");
const common_1 = require("../../session/common");
const roundedCheckbox_1 = require("../shared/controls/roundedCheckbox");
const deviceName_1 = require("./deviceName");
const translation_1 = require("../../services/translation/translation");
const utils_1 = require("../../services/utils");
const devicesService_1 = require("../../services/devices/devicesService");
const common_2 = require("../shared/common");
const common_3 = require("./common");
const types_2 = require("../../services/devices/types");
const decorators_1 = require("../../services/decorators/decorators");
const deviceLicense_1 = __importDefault(require("./deviceLicense"));
const deviceIcon_1 = __importDefault(require("../shared/devices/deviceIcon"));
const openCloseToggle_1 = __importDefault(require("../shared/icons/openCloseToggle"));
class Device extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            expanded: props.deviceMetaData.id === common_1.CLOUD_DEVICE.id
        };
    }
    componentDidMount() {
        this.props.selectionUpdated.subscribe(this.onSelectionUpdated);
    }
    componentWillUnmount() {
        this.props.selectionUpdated.unsubscribe(this.onSelectionUpdated);
    }
    componentDidUpdate(prevProps, prevState) {
        let hasLicenses = this.props.deviceMetaData.licenses.count > 0;
        let hasWarrantyMetadata = !!this.props.deviceMetaData.licenses.getLatestWarrantyDate();
        if (hasLicenses && hasWarrantyMetadata && this.props.sortType !== prevProps.sortType && this.props.sortType === types_1.eDeviceViewSortType.licenseWarranty) {
            this.setState({ ...this.state, expanded: true });
        }
    }
    render() {
        let deviceWrapper = this.props.deviceMetaData;
        let licenses = deviceWrapper.licenses.getLicenses();
        let hasLicenses = licenses.length > 0;
        let expanded = this.state.expanded || !!this.props.freeText;
        let toggleStatusTitle = this.state.expanded ? translation_1.translation.GENERAL__HIDE_TITLE__ACCESSIBILITY : translation_1.translation.GENERAL__SHOW_TITLE__ACCESSIBILITY;
        let canMoveLicensesOutOfThisDevice = deviceWrapper.status !== types_2.eDeviceStatus.readonly;
        let deviceReadStatus = deviceWrapper.status;
        let canSelectAll = canMoveLicensesOutOfThisDevice && hasLicenses &&
            deviceWrapper.licenses.hasSelectableLicense() &&
            (this.props.action === types_1.eDeviceActionType.none ||
                (this.props.action === types_1.eDeviceActionType.activate && deviceWrapper.connected) ||
                (this.props.action === types_1.eDeviceActionType.recover && !deviceWrapper.connected));
        let inactive = !this.isDeviceSelectable();
        let classes = (0, classnames_1.default)("device", { empty: !hasLicenses, disabled: !canMoveLicensesOutOfThisDevice, inactive });
        let deviceName = deviceWrapper.id === common_1.CLOUD_DEVICE.id ? translation_1.translation.DEVICES__LIST_TITLE__MY_LICENSE_ACCOUNT
            : devicesService_1.devicesService.getDeviceNickname(deviceWrapper);
        let selectAllText = (0, utils_1.stringFormat)(translation_1.translation.DEVICES__SELECT_ALL__ALT_TEXT, deviceWrapper.licenses.count.toString(), common_3.DEVICE_TYPE_NAMES_HELPER[deviceWrapper.type], deviceName);
        return React.createElement("div", { "data-device-id": deviceWrapper.id, className: `container ${expanded ? "expanded" : ""} focusTabContainer`, role: "row" },
            React.createElement("div", { key: "header", className: classes, onClick: e => hasLicenses && this.onToggleExpanded(e), role: "cell" },
                canSelectAll &&
                    React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: !deviceWrapper.licenses.hasUnselectedWithCurrentFilter() || this.areAllRemoteLicensesSelected(), accessibility: { label: selectAllText }, dataName: translation_1.translation.DEVICES__SELECT_ALL__ALT_TEXT, focus: common_2.FOCUSABLE, onClick: () => this.props.onDeviceClick(deviceWrapper) }),
                React.createElement(deviceIcon_1.default, { className: "icon", deviceType: deviceWrapper.type, circle: true, disabled: !deviceWrapper.connected }),
                this.renderDeviceInfo(deviceWrapper, deviceReadStatus),
                deviceWrapper.licenses.count > 0 && React.createElement("label", { className: "licenses", "aria-hidden": true }, deviceWrapper.licenses.count),
                hasLicenses && !this.props.freeText &&
                    React.createElement(openCloseToggle_1.default, { open: !this.state.expanded, accessibility: { label: (0, utils_1.stringFormat)(translation_1.translation.DEVICES__DEVICE_LIST_TITLE__ACCESSIBILITY, toggleStatusTitle, deviceName) } })),
            this.renderLicenses(!canSelectAll, licenses, expanded));
    }
    renderDeviceInfo(deviceWrapper, status) {
        return React.createElement("div", { className: "info", key: "licenses" },
            React.createElement(deviceName_1.DeviceName, { device: deviceWrapper, enabled: this.props.canEditDeviceNickname }),
            deviceWrapper.id !== common_1.CLOUD_DEVICE.id && React.createElement("label", { className: "id", "aria-hidden": true }, deviceWrapper.id),
            status === types_2.eDeviceStatus.readonly &&
                React.createElement("label", { className: "readonly", "aria-hidden": true }, translation_1.translation.DEVICES__READONLY_TITLE));
    }
    renderLicenses(disableLicenseSelection, licenses, expanded) {
        return React.createElement("ul", { className: "deviceLicenses", role: "cell", "aria-hidden": !expanded }, licenses.map(l => React.createElement("li", { key: `${l.product.name}_${l.product.majorVersion}_${l.id}`, hidden: !expanded || !l.filterHit, className: "focusListItemContainer" },
            React.createElement(deviceLicense_1.default, { deviceLicense: l, deviceActionType: this.props.action, disabled: disableLicenseSelection, inactive: !this.isLicenseSelectable(l), onDeviceLicenseClick: license => this.props.onDeviceLicenseClick(this.props.deviceMetaData, license) }))));
    }
    onToggleExpanded(_) {
        this.setState({ ...this.state, expanded: !this.state.expanded });
    }
    onSelectionUpdated() {
        let hasSelected = this.props.deviceMetaData.licenses.hasSelected();
        this.setState({ ...this.state, expanded: hasSelected });
    }
    isLicenseSelectable(license) {
        return !!this.props.remoteUrlLicenses?.some(lid => lid === license.id);
    }
    isDeviceSelectable() {
        return (this.props.remoteUrlLicenses?.length ?? 0) > 0;
    }
    areAllRemoteLicensesSelected() {
        return this.isDeviceSelectable() && this.props.deviceMetaData.licenses.getSelected().length === this.props.remoteUrlLicenses?.length;
    }
}
exports.Device = Device;
__decorate([
    componentDecorators_1.stopEvent
], Device.prototype, "onToggleExpanded", null);
__decorate([
    decorators_1.bind
], Device.prototype, "onSelectionUpdated", null);
