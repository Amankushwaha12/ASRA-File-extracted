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
Object.defineProperty(exports, "__esModule", { value: true });
exports.DeviceName = void 0;
const React = __importStar(require("react"));
const devicesService_1 = require("../../services/devices/devicesService");
const componentDecorators_1 = require("../shared/componentDecorators");
const renameIcon_1 = require("../shared/devices/renameIcon");
const common_1 = require("../../session/common");
const session_1 = require("../../session/session");
const types_1 = require("../../services/types");
const logger_1 = require("../../services/log/logger");
const decorators_1 = require("../../services/decorators/decorators");
const keyNames_1 = require("../shared/keyNames");
const common_2 = require("./common");
class DeviceName extends React.Component {
    constructor(props) {
        super(props);
        this.inputElem = React.createRef();
        this.state = {
            isInEdit: false,
            valid: true
        };
    }
    componentDidMount() {
        devicesService_1.devicesService.onDeviceRenamed.subscribe(this.onDeviceRenamed);
    }
    componentWillUnmount() {
        devicesService_1.devicesService.onDeviceRenamed.unsubscribe(this.onDeviceRenamed);
    }
    render() {
        let isCloud = this.props.device.id === common_1.CLOUD_DEVICE.id;
        let classNames = `name ${this.state.isInEdit ? "edit" : "view"}`;
        let editable = this.props.enabled && !isCloud && session_1.session.currentlyLoggedIn;
        let nickName = (0, common_2.getDeviceDisplayName)(this.props.device);
        let nameComponent = this.state.isInEdit ?
            React.createElement("input", { type: "text", className: classNames, ref: this.inputElem, onChange: e => this.onChange(e), defaultValue: nickName, minLength: common_1.MIN_DEVICE_NAME_LENGTH, maxLength: common_1.MAX_DEVICE_NAME_LENGTH, onClick: e => this.onInputClick(e), onKeyDown: e => DeviceName.onKeyDown(e), onKeyUp: e => this.onKeyUp(e), onBlur: e => this.onBlur(e) })
            : React.createElement("label", { className: classNames, "aria-hidden": true, onClick: e => this.onLabelClick(e), onDoubleClick: e => editable && this.onDoubleClick(e) }, nickName);
        return React.createElement("span", { className: "name" },
            nameComponent,
            editable && React.createElement(renameIcon_1.RenameIcon, { editing: this.state.isInEdit, valid: this.state.valid, onEditClick: () => this.onEditClick(), onCancelClick: () => this.onCancelClick(), onSaveClick: () => this.onSaveClick() }));
    }
    onLabelClick(_) {
    }
    onInputClick(_) {
    }
    onEditClick() {
        this.setState({
            ...this.state, isInEdit: !this.state.isInEdit
        }, () => {
            if (!this.inputElem.current) {
                return;
            }
            this.inputElem.current.value = devicesService_1.devicesService.getDeviceNickname(this.props.device);
            this.inputElem.current.focus();
        });
    }
    onCancelClick() {
        this.setState({ ...this.state, isInEdit: false });
    }
    onBlur(_) {
        this.onCancelClick();
    }
    async onSaveClick() {
        if (!this.inputElem.current) {
            return;
        }
        let originalName = devicesService_1.devicesService.getDeviceNickname(this.props.device);
        let name = devicesService_1.devicesService.sanitizeDeviceName(this.inputElem.current.value, originalName);
        try {
            if (name !== originalName) {
                await session_1.session.renameDevice(this.props.device.id, this.props.device.type, name);
            }
        }
        catch (e) {
            logger_1.logger.error("DeviceName::onSaveClick an error has occurred", types_1.CentralError.parse(e));
        }
        this.setState({ ...this.state, isInEdit: false });
    }
    async onKeyUp(e) {
        if (e.key === keyNames_1.keyNames.escape) {
            this.onCancelClick();
        }
        else if (e.key === keyNames_1.keyNames.enter) {
            await this.onSaveClick();
        }
    }
    static onKeyDown(e) {
        if (!e.ctrlKey && !e.altKey && !e.metaKey && e.key.length === 1 && e.key !== ' ' &&
            devicesService_1.devicesService.sanitizeDeviceName(e.key, "**") === "**") {
            e.preventDefault();
        }
        if (e.key === keyNames_1.keyNames.enter || e.key === keyNames_1.keyNames.tab) {
            e.stopPropagation();
            e.preventDefault();
        }
    }
    onChange(_) {
        if (!this.inputElem.current) {
            return;
        }
        let original = this.inputElem.current.value;
        let stripped = devicesService_1.devicesService.stripInvalidDeviceNameChars(original);
        if (stripped !== original) {
            this.inputElem.current.value = stripped;
        }
        let trimmedLength = stripped.trim().length;
        this.setState({
            ...this.state,
            valid: trimmedLength >= common_1.MIN_DEVICE_NAME_LENGTH && trimmedLength <= common_1.MAX_DEVICE_NAME_LENGTH
        });
    }
    onDoubleClick(_) {
        !this.state.isInEdit && this.onEditClick();
    }
    onDeviceRenamed(ea) {
        if (ea.deviceID !== this.props.device.id) {
            return;
        }
        this.setState({ ...this.state });
    }
}
exports.DeviceName = DeviceName;
__decorate([
    componentDecorators_1.stopEvent
], DeviceName.prototype, "onLabelClick", null);
__decorate([
    componentDecorators_1.stopEvent
], DeviceName.prototype, "onInputClick", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("DeviceName::onSaveClick rename a device")
], DeviceName.prototype, "onSaveClick", null);
__decorate([
    componentDecorators_1.stopEvent
], DeviceName.prototype, "onKeyUp", null);
__decorate([
    componentDecorators_1.stopEvent
], DeviceName.prototype, "onChange", null);
__decorate([
    componentDecorators_1.stopEvent
], DeviceName.prototype, "onDoubleClick", null);
__decorate([
    decorators_1.bind
], DeviceName.prototype, "onDeviceRenamed", null);
