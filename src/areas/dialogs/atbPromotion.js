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
exports.AtbPromotion = exports.eAtbPromotionMode = void 0;
const React = __importStar(require("react"));
const types_1 = require("../../services/dialog/types");
const translation_1 = require("../../services/translation/translation");
const common_1 = require("../shared/common");
const roundedCheckbox_1 = require("../shared/controls/roundedCheckbox");
const externalLink_1 = require("../shared/links/externalLink");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const utils_1 = require("../../services/utils");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const common_2 = require("../../services/initialization/behaviours/common");
const openExternal_1 = require("../../services/externalProcess/openExternal");
const decorators_1 = require("../../services/decorators/decorators");
const buttonWithHover_1 = require("../shared/icons/buttonWithHover");
var eAtbPromotionMode;
(function (eAtbPromotionMode) {
    eAtbPromotionMode[eAtbPromotionMode["subscriber"] = 0] = "subscriber";
    eAtbPromotionMode[eAtbPromotionMode["perpetual"] = 1] = "perpetual";
})(eAtbPromotionMode || (exports.eAtbPromotionMode = eAtbPromotionMode = {}));
class AtbPromotion extends React.Component {
    static partialInfoForMode(mode) {
        return {
            args: [mode],
            className: mode === eAtbPromotionMode.subscriber ? "atbPromotion subscriber" : "atbPromotion perpetual"
        };
    }
    constructor(props) {
        super(props);
        this.state = {
            dontShowAgain: false
        };
    }
    componentDidMount() {
        this.props.onBeforeClose.subscribe(this.onBeforeClose);
    }
    componentWillUnmount() {
        this.props.onBeforeClose.unsubscribe(this.onBeforeClose);
    }
    render() {
        const ver = centralSettings_1.centralSettings.maxReleasedVersion.toString();
        if (this.promotionMode === eAtbPromotionMode.subscriber) {
            return React.createElement(React.Fragment, null,
                React.createElement(buttonWithHover_1.ButtonWithHover, { imageUri: "x-close-promo.svg", hoverImageUri: "x-close-promo.svg", classes: `cancelIcon`, focus: common_1.FOCUSABLE, onClick: () => this.props.close({ resultType: types_1.eDialogResult.cancel }), accessibility: { label: translation_1.translation.GENERIC__DIALOG__CLOSE_TITLE, hidden: false } }),
                React.createElement("ul", null,
                    React.createElement("li", null, (0, utils_1.stringFormat)(translation_1.translation.PROMOTION__WCA_V17_FEATURES_AVAILABLE, ver)),
                    React.createElement("li", null,
                        React.createElement(externalLink_1.ExternalLink, { className: "atbPromotionWhatsNewLink", description: (0, utils_1.stringFormat)(translation_1.translation.PROMOTION__SEE_WHATS_NEW_IN_VERSION_LINK, ver), uri: wavesData_1.wavesData.latestFeatures }))),
                React.createElement("div", { className: "buttons", key: "buttons" },
                    React.createElement("button", { key: "continue", autoFocus: true, className: "large", onClick: () => void this.onContinueClick() }, translation_1.translation.PROMOTION__CONTINUE)),
                React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: this.state.dontShowAgain, focus: common_1.FOCUSABLE, className: "dontShowAgain", accessibility: { label: translation_1.translation.PROMOTION__DONT_SHOW_AGAIN__TITLE }, onClick: e => this.onDontShowAgainClick(), autoFocus: false }, translation_1.translation.PROMOTION__DONT_SHOW_AGAIN__TITLE));
        }
        return React.createElement(React.Fragment, null,
            React.createElement(buttonWithHover_1.ButtonWithHover, { imageUri: "x-close-promo.svg", hoverImageUri: "x-close-promo.svg", classes: `cancelIcon`, focus: common_1.FOCUSABLE, onClick: () => this.props.close({ resultType: types_1.eDialogResult.cancel }), accessibility: { label: translation_1.translation.GENERIC__DIALOG__CLOSE_TITLE, hidden: false } }),
            React.createElement("ul", null,
                React.createElement("li", null, (0, utils_1.stringFormat)(translation_1.translation.PROMOTION__LICENSES_ARE_REQUIRED_TO_UNLOCK__MESSAGE, ver, ver)),
                React.createElement("li", null,
                    (0, utils_1.stringFormat)(translation_1.translation.PROMOTION__LEARN_HOW_TO_UPDATE, ver),
                    React.createElement(externalLink_1.ExternalLink, { description: translation_1.translation.PROMOTION__LEARN_HOW_TO_UPDATE_LINK, accessibility: { label: (0, utils_1.stringFormat)(translation_1.translation.PROMOTION__LEARN_HOW_TO_UPDATE, ver) }, uri: wavesData_1.wavesData.updateToLatestVersion })),
                React.createElement("li", null,
                    React.createElement(externalLink_1.ExternalLink, { className: "atbPromotionWhatsNewLink", description: (0, utils_1.stringFormat)(translation_1.translation.PROMOTION__SEE_WHATS_NEW_IN_VERSION_LINK, ver), uri: wavesData_1.wavesData.latestFeatures }))),
            React.createElement("div", { className: "buttons", key: "buttons" },
                React.createElement("button", { key: "close", autoFocus: true, className: "large", onClick: () => this.onGetLatestClick() }, (0, utils_1.stringFormat)(translation_1.translation.PROMOTION__CLOSE, ver))),
            React.createElement("a", { href: "#", className: "atbPromotionContinue", onClick: e => { e.preventDefault(); void this.closeDialog(); } }, translation_1.translation.PROMOTION__ALREADY_UPDATED_OR_NOT_INTERESTED__LINK),
            React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: this.state.dontShowAgain, focus: common_1.FOCUSABLE, className: "dontShowAgain", accessibility: { label: translation_1.translation.PROMOTION__DONT_SHOW_AGAIN__TITLE }, onClick: e => this.onDontShowAgainClick(), autoFocus: false }, translation_1.translation.PROMOTION__DONT_SHOW_AGAIN__TITLE));
    }
    get promotionMode() {
        let raw = this.props.args?.[0];
        return raw === eAtbPromotionMode.subscriber || raw === eAtbPromotionMode.perpetual
            ? raw
            : eAtbPromotionMode.perpetual;
    }
    onBeforeClose(result) {
        this.props.setResultObject({ dontShowAgain: this.state.dontShowAgain });
    }
    async onDontShowAgainClick() {
        this.setState({ ...this.state, dontShowAgain: !this.state.dontShowAgain });
    }
    async closeDialog() {
        await this.props.close({ resultType: types_1.eDialogResult.ok });
    }
    async onContinueClick() {
        await this.closeDialog();
    }
    async onGetLatestClick() {
        await openExternal_1.openExternal.open(wavesData_1.wavesData.latestFeatures);
        setTimeout(() => this.closeDialog(), common_2.RENDER_DEBOUNCE_MS);
    }
}
exports.AtbPromotion = AtbPromotion;
AtbPromotion.promotedVersion = 17;
__decorate([
    decorators_1.bind
], AtbPromotion.prototype, "onBeforeClose", null);
