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
Object.defineProperty(exports, "__esModule", { value: true });
exports.Subscriptions = void 0;
const React = __importStar(require("react"));
const subscription_1 = require("./subscription");
const types_1 = require("../../products/types");
const translation_1 = require("../../../services/translation/translation");
const externalLink_1 = require("../../shared/links/externalLink");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const internalLink_1 = require("../../shared/links/internalLink");
const common_1 = require("../../main/common");
class Subscriptions extends React.Component {
    constructor(props) {
        super(props);
        this.state = {};
    }
    render() {
        let mySubscriptions = this.props.subscriptionLicenses;
        let subscriptions;
        let noSubscriptions = !mySubscriptions || mySubscriptions.length === 0;
        if (noSubscriptions) {
            let myProductsLink = React.createElement("span", { className: "info" },
                translation_1.translation.SUBSCRIPTION__NO_SUBSCRIPTIONS_MY_PRODUCTS__TEXT,
                React.createElement(internalLink_1.InternalLink, { className: "other", view: common_1.MAIN_VIEWS.products, description: translation_1.translation.SUBSCRIPTION__NO_SUBSCRIPTIONS_MY_PRODUCTS__LINK, navParams: { group: types_1.eProductsGroupType.myProducts }, hotspotItem: true }),
                translation_1.translation.SUBSCRIPTION__NO_SUBSCRIPTIONS_MY_PRODUCTS__POST_LINK);
            subscriptions = React.createElement("li", { className: "container license empty" },
                React.createElement("span", { className: "info" },
                    translation_1.translation.SUBSCRIPTION__NO_SUBSCRIPTIONS__TEXT,
                    React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION__NO_SUBSCRIPTIONS__LINK, uri: wavesData_1.wavesData.subscriptionSubscribeNow, hotspotItem: true }),
                    translation_1.translation.SUBSCRIPTION__NO_SUBSCRIPTIONS__POST_LINK),
                myProductsLink);
        }
        else {
            subscriptions = mySubscriptions.map(sbs => React.createElement(subscription_1.Subscription, { license: sbs, key: sbs.id?.toString() }));
        }
        return React.createElement("div", { className: "subscriptions", "data-tour-id": "subscriptions" },
            React.createElement("div", { className: "header" },
                React.createElement("label", { className: "title" }, translation_1.translation.SUBSCRIPTION__MY_SUBSCRIPTIONS__TITLE),
                !noSubscriptions && React.createElement(externalLink_1.MemoizedExternalLink, { className: "addPlan", description: translation_1.translation.SUBSCRIPTION__ADD_SUBSCRIPTION__LINK, uri: wavesData_1.wavesData.subscriptionAddSubscription, tourID: "addPlan", hotspotItem: true })),
            React.createElement("ul", { className: "list" },
                subscriptions,
                !noSubscriptions && React.createElement("li", { className: "manage" },
                    React.createElement(externalLink_1.MemoizedExternalLink, { description: translation_1.translation.SUBSCRIPTION__MANAGE__LINK, uri: wavesData_1.wavesData.subscriptionManage, tourID: "manage", hotspotItem: true }))));
    }
}
exports.Subscriptions = Subscriptions;
