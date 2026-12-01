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
exports.RecoverableInfo = void 0;
const React = __importStar(require("react"));
const translation_1 = require("../../services/translation/translation");
const utils_1 = require("../../services/utils");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const componentDecorators_1 = require("../shared/componentDecorators");
const types_1 = require("../../services/dialog/types");
const dialogService_1 = require("../../services/dialog/dialogService");
const actions_1 = require("../../services/dialog/actions");
const invertedInfoIcon_1 = __importDefault(require("../shared/icons/invertedInfoIcon"));
const recoverableInfoDialog_1 = __importDefault(require("../dialogs/recoverableInfoDialog"));
class RecoverableInfo extends React.Component {
    constructor(props) {
        super(props);
        this.state = {};
    }
    render() {
        let recoverableFromDate = !!this.props.license.recoverableFrom ?
            (0, utils_1.dateFormat)(this.props.license.recoverableFrom, centralSettings_1.centralSettings.expirationDateFormat) : "N/A";
        return React.createElement("div", { className: "recoverableFrom" },
            React.createElement("label", null,
                translation_1.translation.DEVICES__RECOVERABLE_FROM__TITLE,
                " ",
                recoverableFromDate,
                " "),
            React.createElement(invertedInfoIcon_1.default, { className: "recoverDetails", onClick: e => this.onIconClick(e) }));
    }
    async onIconClick(_) {
        let recoverableFromDate = !!this.props.license.recoverableFrom ?
            (0, utils_1.dateFormat)(this.props.license.recoverableFrom, centralSettings_1.centralSettings.expirationDateFormat) : "N/A";
        let recoveredOn = !!this.props.license.lastRecoveryDate ?
            (0, utils_1.dateFormat)(this.props.license.lastRecoveryDate, centralSettings_1.centralSettings.expirationDateFormat) : "N/A";
        let dialogInfo = {
            title: translation_1.translation.DEVICES__RECOVER_INFO__TITLE,
            customContentClass: recoverableInfoDialog_1.default,
            className: "recoverableInfo generic",
            closeable: true,
            recoveredOn: recoveredOn,
            recoverableFrom: recoverableFromDate,
            actions: [new actions_1.DialogActionButton("ok", types_1.eDialogResult.ok)]
        };
        await dialogService_1.dialogService.showDialog(dialogInfo);
    }
}
exports.RecoverableInfo = RecoverableInfo;
__decorate([
    componentDecorators_1.stopEvent
], RecoverableInfo.prototype, "onIconClick", null);
exports.default = RecoverableInfo;
