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
exports.SettingsSelectFolder = void 0;
const React = __importStar(require("react"));
const tooltip_1 = require("../../shared/controls/tooltip");
const common_1 = require("../../shared/common");
const translation_1 = require("../../../services/translation/translation");
const utils_1 = require("../../../services/utils");
const componentDecorators_1 = require("../../shared/componentDecorators");
const openExternal_1 = require("../../../services/externalProcess/openExternal");
const browseIcon_1 = __importDefault(require("../../shared/icons/browseIcon"));
class SettingsSelectFolder extends React.Component {
    constructor(props) {
        super(props);
        this.state = {};
    }
    render() {
        return React.createElement("div", { className: "row sampleLibrary" },
            React.createElement("label", { className: "caption", "aria-hidden": true },
                this.props.title,
                React.createElement(tooltip_1.Tooltip, { text: this.props.tooltip })),
            React.createElement("label", { className: "path", title: this.props.path, "aria-hidden": true },
                React.createElement(browseIcon_1.default, { onClick: e => this.onOpenFolder(e), path: this.props.path }),
                this.props.path),
            React.createElement("button", { className: "browsePath nondescript", onClick: e => this.props.onBrowse(e), tabIndex: common_1.TAB_INDEX_AUTO, type: "button", "aria-label": `${this.props.title} ${this.props.path}`, "aria-roledescription": (0, utils_1.stringFormat)(translation_1.translation.SETTINGS__FORM_BUTTON__ACCESSIBILITY, translation_1.translation.SETTINGS__CHANGE_TITLE) }, translation_1.translation.SETTINGS__CHANGE_TITLE));
    }
    onOpenFolder(_) {
        openExternal_1.openExternal.browse(this.props.path);
    }
}
exports.SettingsSelectFolder = SettingsSelectFolder;
__decorate([
    componentDecorators_1.stopEvent
], SettingsSelectFolder.prototype, "onOpenFolder", null);
