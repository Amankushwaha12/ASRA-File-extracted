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
exports.SettingsRepositoryEditor = void 0;
const React = __importStar(require("react"));
const lodash_1 = require("lodash");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
const roundedCheckbox_1 = require("../../shared/controls/roundedCheckbox");
const types_1 = require("../../../services/os/types");
const utils_1 = require("../../../services/utils");
const translation_1 = require("../../../services/translation/translation");
const userSettings_1 = require("../../../services/configuration/user/userSettings");
const logger_1 = require("../../../services/log/logger");
const componentDecorators_1 = require("../../shared/componentDecorators");
const settingsRepositoryRequirementsVersionEditor_1 = require("./settingsRepositoryRequirementsVersionEditor");
const settingsCustomRepoRev_1 = require("./settingsCustomRepoRev");
const osService_1 = require("../../../services/os/osService");
class SettingsRepositoryEditor extends React.Component {
    constructor(props) {
        super(props);
        this.id = `SettingsRepositoryRequirementsEditor${++SettingsRepositoryEditor.sId}`;
        this.osKeysCombos = [
            { os: types_1.eOSType.mac, key: "min" },
            { os: types_1.eOSType.mac, key: "max" },
            { os: types_1.eOSType.windows, key: "min" },
            { os: types_1.eOSType.windows, key: "max" }
        ];
        this.state = {};
    }
    render() {
        return React.createElement("div", { className: "row repositoryEditor" },
            React.createElement("label", { className: "caption", htmlFor: this.id }, translation_1.translation.SETTINGS__EDIT_REPOSITORIES__TITLE),
            React.createElement("table", { id: this.id },
                React.createElement("colgroup", { span: 1 }),
                React.createElement("colgroup", { span: 1 }),
                React.createElement("colgroup", { span: 2 }),
                React.createElement("colgroup", { span: 4 }),
                React.createElement("thead", null,
                    React.createElement("tr", null,
                        React.createElement("td", { rowSpan: 2 }, "\u00A0"),
                        React.createElement("th", { rowSpan: 2, className: "customRepo" }, translation_1.translation.SETTINGS__EDIT_REPOSITORY_REV__TITLE),
                        React.createElement("th", { colSpan: 2, scope: "colgroup", className: "mac" }, (0, utils_1.enumValueToString)(types_1.eOSType, types_1.eOSType.mac)),
                        React.createElement("th", { colSpan: 4, scope: "colgroup", className: "windows resetContainer" },
                            (0, utils_1.enumValueToString)(types_1.eOSType, types_1.eOSType.windows),
                            React.createElement("button", { type: "button", className: "nondescript", onClick: e => this.onRestoreDefaultClick(e) }, translation_1.translation.SETTINGS__EDIT_REPOSITORY_RESET__TITLE))),
                    React.createElement("tr", { className: "headers" },
                        React.createElement("th", { className: "mac" }, translation_1.translation.SETTINGS__EDIT_REPOSITORY_MIN__TITLE),
                        React.createElement("th", { className: "mac" }, translation_1.translation.SETTINGS__EDIT_REPOSITORY_MAX__TITLE),
                        React.createElement("th", { className: "windows" }, translation_1.translation.SETTINGS__EDIT_REPOSITORY_MIN__TITLE),
                        React.createElement("th", { className: "windows" }, translation_1.translation.SETTINGS__EDIT_REPOSITORY_MAX__TITLE),
                        osService_1.osService.osType === types_1.eOSType.windows &&
                            React.createElement("th", { className: "windows venue" }, translation_1.translation.SETTINGS__EDIT_REPOSITORY_VENUE_SUPPORTED__TITLE),
                        osService_1.osService.osType === types_1.eOSType.windows &&
                            React.createElement("th", { className: "windows aio" }, translation_1.translation.SETTINGS__EDIT_REPOSITORY_AIO_SUPPORTED__TITLE))),
                React.createElement("tbody", null, centralSettings_1.centralSettings.onlineProducts.map(op => this.renderRepository(op)))));
    }
    renderRepository(repo) {
        return React.createElement("tr", { key: repo.repositoryKey.toString(), className: "repository" },
            React.createElement("th", { scope: "row" }, `V${repo.repositoryKey.toString()}`),
            React.createElement("td", null,
                React.createElement(settingsCustomRepoRev_1.SettingsCustomRepoRev, { repositoryKey: repo.repositoryKey })),
            this.renderVersionsEditor(repo),
            osService_1.osService.osType === types_1.eOSType.windows &&
                React.createElement("td", { className: "windows venue" },
                    React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: repo[types_1.eOSType.windows].compatibleWithVenue || false, onClick: () => this.onCompatibleWithVenueClicked(repo) })),
            osService_1.osService.osType === types_1.eOSType.windows &&
                React.createElement("td", { className: "windows aio" },
                    React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: repo[types_1.eOSType.windows].compatibleWithAio || false, onClick: () => this.onCompatibleWithAioClicked(repo) })));
    }
    renderVersionsEditor(repo) {
        return this.osKeysCombos.map((okc, index) => {
            let key = index.toString();
            let className = (0, utils_1.enumValueToString)(types_1.eOSType, okc.os).toLocaleLowerCase();
            return React.createElement("td", { className: className, key: key },
                React.createElement(settingsRepositoryRequirementsVersionEditor_1.SettingsRepositoryRequirementsVersionEditor, { osType: okc.os, propKey: okc.key, repositoryKey: repo.repositoryKey, onChange: v => this.onVersionChanged(repo, okc.os, okc.key, v) }));
        });
    }
    onVersionChanged(repo, osType, key, newVersion) {
        let updatedRepositoryInfo = this.getRepositoryRequirements(repo);
        let osSpecificValues = updatedRepositoryInfo[osType];
        if (newVersion.major === 0) {
            if (key === "min") {
                logger_1.logger.warn(`${this.constructor.name}::${SettingsRepositoryEditor.prototype.onVersionChanged.name} cannot remove min version`);
            }
            else {
                osSpecificValues = { ...osSpecificValues, max: undefined };
            }
        }
        else {
            osSpecificValues = { ...osSpecificValues, [key]: newVersion };
        }
        this.props.onRepositoryRequirementChanges({ ...updatedRepositoryInfo, [osType]: osSpecificValues });
    }
    getRepositoryRequirements(repo) {
        let result;
        if (repo.repositoryKey in userSettings_1.userSettings.advancedMode.repositoryOverrides) {
            result = (0, lodash_1.cloneDeep)(userSettings_1.userSettings.advancedMode.repositoryOverrides[repo.repositoryKey]);
        }
        if (!result) {
            result = (0, lodash_1.cloneDeep)(centralSettings_1.centralSettings.onlineProducts.find(r => r.repositoryKey === repo.repositoryKey));
        }
        return result;
    }
    onCompatibleWithVenueClicked(repo) {
        let updatedRepositoryInfo = this.getRepositoryRequirements(repo);
        updatedRepositoryInfo = {
            ...updatedRepositoryInfo,
            [types_1.eOSType.windows]: {
                ...updatedRepositoryInfo[types_1.eOSType.windows],
                compatibleWithVenue: !updatedRepositoryInfo[types_1.eOSType.windows].compatibleWithVenue
            }
        };
        this.props.onRepositoryRequirementChanges(updatedRepositoryInfo);
    }
    onCompatibleWithAioClicked(repo) {
        let updatedRepositoryInfo = this.getRepositoryRequirements(repo);
        updatedRepositoryInfo = {
            ...updatedRepositoryInfo,
            [types_1.eOSType.windows]: {
                ...updatedRepositoryInfo[types_1.eOSType.windows],
                compatibleWithAio: !updatedRepositoryInfo[types_1.eOSType.windows].compatibleWithAio
            }
        };
        this.props.onRepositoryRequirementChanges(updatedRepositoryInfo);
    }
    onRestoreDefaultClick(_) {
        this.props.onRestoreDefaultsClick();
    }
}
exports.SettingsRepositoryEditor = SettingsRepositoryEditor;
SettingsRepositoryEditor.sId = 0;
__decorate([
    componentDecorators_1.stopEvent
], SettingsRepositoryEditor.prototype, "onRestoreDefaultClick", null);
