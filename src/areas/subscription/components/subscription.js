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
exports.Subscription = void 0;
const React = __importStar(require("react"));
const classnames_1 = __importDefault(require("classnames"));
const themeContext_1 = require("../../contexts/themeContext");
const translation_1 = require("../../../services/translation/translation");
const common_1 = require("../../../session/common");
const productIcon_1 = __importDefault(require("../../shared/icons/productIcon"));
const licenseLocation_1 = __importDefault(require("../../products/online/shared/licenseLocation"));
const expiresRenews_1 = __importDefault(require("../../shared/controls/expiresRenews"));
const paymentIssueColumn_1 = __importDefault(require("../../shared/controls/paymentIssueColumn"));
class Subscription extends React.Component {
    constructor(props) {
        super(props);
        this.state = {};
    }
    render() {
        let license = this.props.license;
        let ariaLabel;
        if (license.deviceID === common_1.CLOUD_DEVICE.id) {
            ariaLabel = translation_1.translation.SUBSCRIPTION__NOT_ACTIVATED__ARIA;
        }
        else {
            ariaLabel = `${translation_1.translation.SUBSCRIPTION__ACTIVATE_TO__TITLE} ${license.deviceNickname}`;
        }
        let className = (0, classnames_1.default)("container license", { disabled: license.activatedOnOtherMachine });
        let product = this.props.license.product;
        return React.createElement("li", { className: className, "data-subscription-license-id": license.id, "data-version-id": license.versionID },
            React.createElement(productIcon_1.default, { hasImageFileName: product.hasImageFileName, productImageFileName: product.imageFileName }),
            React.createElement("label", { className: "tierName" }, license.product.name),
            React.createElement("label", { className: "tierName screenReaderOnly" }, ariaLabel),
            license.deviceID !== common_1.CLOUD_DEVICE.id &&
                React.createElement("label", { className: "activatedTo", "aria-hidden": true }, translation_1.translation.SUBSCRIPTION__ACTIVATE_TO__TITLE),
            React.createElement(licenseLocation_1.default, { licenseMetadata: license }),
            license.expirationDateString && !license.isSBSPaymentIssue && React.createElement(expiresRenews_1.default, { license: license }),
            license.isSBSPaymentIssue && React.createElement(paymentIssueColumn_1.default, { license: license }));
    }
}
exports.Subscription = Subscription;
Subscription.contextType = themeContext_1.ThemeContext;
