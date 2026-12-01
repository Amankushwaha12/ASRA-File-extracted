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
const React = __importStar(require("react"));
const roundedCheckbox_1 = require("../shared/controls/roundedCheckbox");
const translation_1 = require("../../services/translation/translation");
const common_1 = require("../shared/common");
const openExternal_1 = require("../../services/externalProcess/openExternal");
const componentDecorators_1 = require("../shared/componentDecorators");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
class AcceptOrViewEula extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            eulaAccepted: false
        };
    }
    render() {
        return React.createElement("div", { className: "eulaAcceptance" },
            React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: this.state.eulaAccepted, focus: common_1.FOCUSABLE, accessibility: { label: translation_1.translation.EULA__I_ACCEPT__ACCESSIBILITY_TEXT }, onClick: e => this.onCheckboxClick(e), autoFocus: !this.props.hasError },
                translation_1.translation.EULA__EULA_MESSAGE__TEXT1,
                React.createElement("a", { draggable: false, onClick: e => this.onEulaLinkClick(e), href: "#" }, translation_1.translation.EULA__EULA_MESSAGE__EULA_LINK),
                translation_1.translation.EULA__EULA_MESSAGE__TEXT2,
                React.createElement("a", { draggable: false, onClick: e => this.onPrivacyPolicyClick(e), href: "#" }, translation_1.translation.EULA__EULA_MESSAGE__PRIVACY_LINK),
                translation_1.translation.EULA__EULA_MESSAGE__TEXT3),
            React.createElement("button", { className: "continue", onClick: () => this.props.onEulaAccepted(), disabled: !this.state.eulaAccepted, "aria-label": translation_1.translation.EULA__I_AGREE__ACTION }, translation_1.translation.EULA__I_AGREE__ACTION));
    }
    onCheckboxClick(_) {
        this.setState({ ...this.state, eulaAccepted: !this.state.eulaAccepted });
    }
    async onEulaLinkClick(_) {
        await openExternal_1.openExternal.open(wavesData_1.wavesData.splashScreenEula);
    }
    async onPrivacyPolicyClick(_) {
        await openExternal_1.openExternal.open(wavesData_1.wavesData.splashScreenPrivacyPolicy);
    }
}
__decorate([
    componentDecorators_1.stopEvent
], AcceptOrViewEula.prototype, "onCheckboxClick", null);
__decorate([
    componentDecorators_1.stopEvent
], AcceptOrViewEula.prototype, "onEulaLinkClick", null);
__decorate([
    componentDecorators_1.stopEvent
], AcceptOrViewEula.prototype, "onPrivacyPolicyClick", null);
exports.default = AcceptOrViewEula;
