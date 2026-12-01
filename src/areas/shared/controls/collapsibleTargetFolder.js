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
exports.CollapsibleTargetFolder = void 0;
const React = __importStar(require("react"));
const componentDecorators_1 = require("../componentDecorators");
const dialogService_1 = require("../../../services/dialog/dialogService");
const osService_1 = require("../../../services/os/osService");
const logger_1 = require("../../../services/log/logger");
const types_1 = require("../../../services/types");
const translation_1 = require("../../../services/translation/translation");
const collapsible_1 = require("./collapsible");
const common_1 = require("../common");
const utils_1 = require("../../../services/utils");
const externalDevices_1 = require("../../../services/externalDevices/externalDevices");
const EXTERNAL_DEVICES_CHANGE_VALIDATION_MS = 50;
class CollapsibleTargetFolder extends React.Component {
    constructor(props) {
        super(props);
        this.validateExternalDevicesCallbackID = 0;
        this.state = {
            collapsed: false
        };
    }
    async componentDidMount() {
        let currentPath = this.props.targetFolder;
        if (!currentPath.value || !currentPath.isValid) {
            return;
        }
        await this.validatePath(currentPath.value);
        this.validateExternalDevicesCallbackID = externalDevices_1.externalDevices.onDevicesChanged.subscribe(() => this.validateExternalDevices());
    }
    componentWillUnmount() {
        this.validateExternalDevicesCallbackID && externalDevices_1.externalDevices.onDevicesChanged.unsubscribeByID(this.validateExternalDevicesCallbackID);
        this.validateExternalDevicesCallbackID = 0;
    }
    render() {
        let content;
        let browse = null;
        if (!this.props.hideTargetFolder) {
            let text = this.props.targetFolder?.value || translation_1.translation.PRODUCTS__PLEASE_SELECT_TARGET_FOLDER_TITLE;
            browse = React.createElement("a", { className: "farSide focusListItem focusTabItem", "data-name": translation_1.translation.SETTINGS__BROWSE_TITLE, onClick: e => this.onFolderSelectionChanged(e), href: "#", role: "button", "aria-label": translation_1.translation.PRODUCTS__TARGET_FOLDER_TITLE__ACCESSIBILITY }, translation_1.translation.SETTINGS__BROWSE_TITLE);
            content = React.createElement("div", { className: "textWithAction" },
                this.renderPath(text),
                this.renderValidationMessage(),
                browse);
        }
        return React.createElement(collapsible_1.Collapsible, { className: this.props.classes, title: this.props.title, focus: common_1.FOCUSABLE, accessibility: { label: translation_1.translation.PRODUCTS__SAMPLE_LIBRARIES_DATA_FOLDER_TITLE, role: "button" } },
            content,
            this.props.children);
    }
    renderPath(text) {
        return this.props.targetFolder.isValid &&
            React.createElement("label", { title: (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__TARGET_FOLDER_PATH__ACCESSIBILITY, text) }, text);
    }
    renderValidationMessage() {
        return !this.props.targetFolder.isValid && React.createElement("label", { className: "validationMessage" }, this.props.targetFolder.message);
    }
    onClick(_) {
        this.setState({ ...this.state, collapsed: !this.state.collapsed });
    }
    async onFolderSelectionChanged(_) {
        try {
            let path = await dialogService_1.dialogService.selectFolder({ origin: this.props.targetFolder?.value || osService_1.osService.desktopPath });
            if (!path) {
                return;
            }
            if (this.props.folderSuffix && !path.endsWith(this.props.folderSuffix)) {
                path = osService_1.osService.concatPath(path, this.props.folderSuffix);
            }
            if (path === this.props.targetFolder.value) {
                return;
            }
            await this.validatePath(path);
        }
        catch (e) {
            logger_1.logger.error("productsDrawer::onSelectTargetFolder failed", types_1.CentralError.parse(e).message);
        }
    }
    async validatePath(path) {
        let validationMessage = "";
        if (!await osService_1.osService.isPathWritable(path) &&
            (!await osService_1.osService.makePath(path) ||
                !osService_1.osService.makeWritable(path))) {
            validationMessage = translation_1.translation.PRODUCTS__FOLDER_IS_NOT_WRITABLE_MESSAGE;
        }
        this.props.onFolderSelectionChanged({
            value: path,
            message: validationMessage,
            isValid: !validationMessage
        });
    }
    async validateExternalDevices() {
        setTimeout(async () => await this.validatePath(this.props.targetFolder.value), EXTERNAL_DEVICES_CHANGE_VALIDATION_MS);
    }
}
exports.CollapsibleTargetFolder = CollapsibleTargetFolder;
__decorate([
    componentDecorators_1.stopEvent
], CollapsibleTargetFolder.prototype, "onClick", null);
__decorate([
    componentDecorators_1.stopEvent
], CollapsibleTargetFolder.prototype, "onFolderSelectionChanged", null);
