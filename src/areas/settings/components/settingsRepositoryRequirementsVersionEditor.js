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
exports.SettingsRepositoryRequirementsVersionEditor = void 0;
const React = __importStar(require("react"));
const common_1 = require("../../../services/version/common");
const utils_1 = require("../../../services/utils");
const translation_1 = require("../../../services/translation/translation");
const keyNames_1 = require("../../shared/keyNames");
const userSettings_1 = require("../../../services/configuration/user/userSettings");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
const componentDecorators_1 = require("../../shared/componentDecorators");
const VERSION_PATTERN = /^(?:\d+\.){0,2}\d+$/;
class SettingsRepositoryRequirementsVersionEditor extends React.Component {
    constructor(props) {
        super(props);
        this.listenerId = 0;
        this.state = { value: this.getOverrideVersionAsString(this.props.osType, this.props.repositoryKey, this.props.propKey) };
    }
    componentDidMount() {
        this.listenerId = userSettings_1.userSettings.onChange.subscribe(() => {
            let storedValue = this.getOverrideVersionAsString(this.props.osType, this.props.repositoryKey, this.props.propKey);
            if (storedValue !== this.state.value) {
                this.setState({ ...this.state, value: storedValue });
            }
        });
    }
    componentWillUnmount() {
        this.listenerId && userSettings_1.userSettings.onChange.unsubscribeByID(this.listenerId);
    }
    render() {
        return React.createElement("input", { type: "text", pattern: VERSION_PATTERN.toString().slice(1, -1), value: this.state.value, placeholder: translation_1.translation.SETTINGS__EDIT_REPOSITORY_NONE__VALUE, onChange: e => this.onChange(e), onKeyDown: e => this.onKeyDown(e), onBlur: e => this.onBlur(e) });
    }
    getOverrideVersionAsString(osType, repositoryKey, key) {
        let origVersion = userSettings_1.userSettings.advancedMode.repositoryOverrides?.[repositoryKey]?.[osType]?.[key] ??
            centralSettings_1.centralSettings.onlineProducts.find(r => r.repositoryKey === repositoryKey)?.[osType]?.[key];
        return origVersion ? (0, utils_1.trimTrailingZeros)((0, common_1.versionMajorMinorFixToString)(origVersion)) : "";
    }
    onChange(e) {
        this.setState({ ...this.state, value: e.target.value });
    }
    onKeyDown(e) {
        if (e.key === keyNames_1.keyNames.enter) {
            e.preventDefault();
            e.stopPropagation();
            this.handleChange();
        }
    }
    onBlur(_) {
        this.handleChange();
    }
    handleChange() {
        let trimmedValue = this.state.value.trim();
        let storedValue = this.getOverrideVersionAsString(this.props.osType, this.props.repositoryKey, this.props.propKey);
        if (trimmedValue === storedValue) {
            return;
        }
        else if (VERSION_PATTERN.test(trimmedValue) || (this.props.propKey === "max" && !trimmedValue)) {
            this.props.onChange((0, common_1.extractVersionFromString)(trimmedValue || "0"));
        }
        else {
            this.setState({ ...this.state, value: storedValue });
        }
    }
}
exports.SettingsRepositoryRequirementsVersionEditor = SettingsRepositoryRequirementsVersionEditor;
__decorate([
    componentDecorators_1.stopEvent
], SettingsRepositoryRequirementsVersionEditor.prototype, "onChange", null);
