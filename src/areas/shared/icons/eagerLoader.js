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
const React = __importStar(require("react"));
const common_1 = require("../drawer/common");
const themeContext_1 = require("../../contexts/themeContext");
const imageIcon_1 = require("./imageIcon");
const personalizedBannerService_1 = require("../../../services/marketing/personalizedBannerService");
const marketingBanner_1 = __importDefault(require("../drawer/marketingBanner"));
const EagerLoader = () => {
    const theme = React.useContext(themeContext_1.ThemeContext);
    const [marketingLinks, setMarketingLinks] = React.useState(null);
    React.useEffect(() => {
        const refresh = () => {
            const nextLinks = getMarketingLinks();
            if (!nextLinks) {
                return;
            }
            setMarketingLinks(currentLinks => currentLinks && areMarketingLinksEqual(currentLinks, nextLinks) ? currentLinks : nextLinks);
        };
        const subscriptionID = personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(refresh);
        return () => personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribeByID(subscriptionID);
    }, []);
    let items = [];
    let deviceTypes = ["cloud", "usb", "comp"];
    let enableDisable = ["enable", "disable"];
    let circles = ["", "-circle"];
    for (let circle of circles) {
        for (let icon of deviceTypes) {
            for (let enable of enableDisable) {
                let uri = `devices/${icon}-${enable}${circle}.svg`;
                items.push(React.createElement(imageIcon_1.MemoizedIcon, { key: uri, imageUri: uri }));
            }
        }
    }
    let baseNames = ["all-products", "devices", "folder", "install", "licenses", "lobby", "offline-installer", "settings", "support"];
    let selectedVariations = ["", "-selected"];
    for (let name of baseNames) {
        for (let variation of selectedVariations) {
            let uri = `actions/${name}${variation}.svg`;
            items.push(React.createElement(imageIcon_1.MemoizedIcon, { key: uri, imageUri: uri }));
        }
    }
    baseNames = ["check-mark", "mail", "phone"];
    for (let name of baseNames) {
        for (let variation of enableDisable) {
            let uri = `controls/${theme}/${name}-${variation}.svg`;
            items.push(React.createElement(imageIcon_1.MemoizedIcon, { key: uri, imageUri: uri }));
        }
    }
    baseNames = ["lock", "warning", "info", "info-hover", "library", "radio", "radio-selected"];
    for (let name of baseNames) {
        let uri = `controls/${theme}/${name}.svg`;
        items.push(React.createElement(imageIcon_1.MemoizedIcon, { key: uri, imageUri: uri }));
    }
    baseNames = ["failed", "info", "notice", "repair", "stop", "success"];
    for (let dialogName of baseNames) {
        let uri = `dialogs/${dialogName}.svg`;
        items.push(React.createElement(imageIcon_1.MemoizedIcon, { imageUri: uri, key: uri }));
    }
    if (marketingLinks) {
        items.push(React.createElement(marketingBanner_1.default, { specialsUri: marketingLinks.small, key: `marketingSmall`, marketingBannerType: common_1.eMarketingBannerType.small }));
        items.push(React.createElement(marketingBanner_1.default, { specialsUri: marketingLinks.large, key: `marketingLarge`, marketingBannerType: common_1.eMarketingBannerType.large }));
    }
    items.push(React.createElement("label", { key: "thin", className: "eager thin" }), React.createElement("label", { key: "emphasis", className: "eager emphasis" }), React.createElement("label", { key: "sleek", className: "eager sleek" }), React.createElement("label", { key: "dominant", className: "eager dominant" }));
    return React.createElement("span", { hidden: true }, items);
};
function getMarketingLinks() {
    const small = personalizedBannerService_1.personalizedBannerService.getLicensesMarketingLinkSmall();
    const large = personalizedBannerService_1.personalizedBannerService.getLicensesMarketingLinkLarge();
    if (!small || !large) {
        return null;
    }
    return { small, large };
}
function areMarketingLinksEqual(current, next) {
    return current.small === next.small && current.large === next.large;
}
exports.default = EagerLoader;
