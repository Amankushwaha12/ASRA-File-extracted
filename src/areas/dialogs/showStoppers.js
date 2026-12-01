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
exports.ShowStoppers = void 0;
const React = __importStar(require("react"));
const types_1 = require("../../services/dialog/types");
const translation_1 = require("../../services/translation/translation");
const componentDecorators_1 = require("../shared/componentDecorators");
const processList_1 = require("../../services/processesList/processList");
const types_2 = require("../../services/centralProcesses/types");
const imageIcon_1 = require("../shared/icons/imageIcon");
const keyNames_1 = require("../shared/keyNames");
const decorators_1 = require("../../services/decorators/decorators");
const REFRESH_LIST_TIMEOUT_MS = 3000;
class ShowStoppers extends React.Component {
    constructor(props) {
        super(props);
        this.id = ShowStoppers.sId++;
        this.validator = props.args?.[0];
        this.state = {
            processes: props.args?.[1] || [],
            canConfirm: false,
            title: translation_1.translation.VALIDATION__PLEASE_CLOSE_THE_FOLLOWING_APPLICATIONS_TITLE
        };
    }
    componentDidMount() {
        this.refreshList();
        this.getRunningProcessesTimer = setInterval(() => this.refreshList(), REFRESH_LIST_TIMEOUT_MS);
        document.addEventListener("keyup", this.onKeyUp);
    }
    componentWillUnmount() {
        this.getRunningProcessesTimer && clearTimeout(this.getRunningProcessesTimer);
        document.removeEventListener("keyup", this.onKeyUp);
    }
    render() {
        let appsToClose = this.state.processes.join(", ");
        let titleID = `lblTitle${this.id}`;
        let messageID = `lblMessage${this.id}`;
        return React.createElement(React.Fragment, null,
            React.createElement(imageIcon_1.MemoizedIcon, { imageUri: "dialogs/notice.svg", key: "icon" }),
            React.createElement("label", { className: "title", key: "title", id: titleID }, this.state.title),
            React.createElement("label", { className: "message", key: "message", title: appsToClose, id: messageID }, appsToClose),
            React.createElement("div", { className: "actions", key: "actions" },
                React.createElement("button", { type: "button", className: "cancel", onClick: e => this.onCancelClick(e), autoFocus: true, "aria-labelledby": `${titleID} ${messageID}` }, translation_1.translation.PROGRESS__CANCEL_TITLE),
                this.state.canConfirm &&
                    React.createElement("button", { type: "button", className: "continue", onClick: e => this.onContinueClick(e) }, translation_1.translation.PROGRESS__OK_TITLE)));
    }
    updateFromValidator(validationResult) {
        if (validationResult.status === types_2.eValidationStatus.success) {
            this.getRunningProcessesTimer && clearTimeout(this.getRunningProcessesTimer);
            this.setState({ processes: [], canConfirm: true, title: translation_1.translation.VALIDATION__YOU_MAY_PROCEED_TITLE });
            this.props.close({ resultType: types_1.eDialogResult.ok });
        }
        else {
            validationResult.issues.splice(0, 1);
            this.setState({ ...this.state, processes: validationResult.issues });
        }
    }
    onCancelClick(_) {
        this.props.close({ resultType: types_1.eDialogResult.cancel });
    }
    onContinueClick(_) {
        this.props.close({ resultType: types_1.eDialogResult.ok });
    }
    onKeyUp(e) {
        if (e.key === keyNames_1.keyNames.escape) {
            this.props.close({ resultType: types_1.eDialogResult.cancel });
        }
    }
    refreshList() {
        if (this.validator) {
            this.validator.validate().then(res => this.updateFromValidator(res));
        }
        else {
            processList_1.processList.getProcesses()
                .then(rp => this.setState({ ...this.state, processes: rp.map(p => p.processName) }));
        }
    }
}
exports.ShowStoppers = ShowStoppers;
ShowStoppers.sId = 0;
__decorate([
    componentDecorators_1.stopEvent
], ShowStoppers.prototype, "onCancelClick", null);
__decorate([
    componentDecorators_1.stopEvent
], ShowStoppers.prototype, "onContinueClick", null);
__decorate([
    decorators_1.bind
], ShowStoppers.prototype, "onKeyUp", null);
