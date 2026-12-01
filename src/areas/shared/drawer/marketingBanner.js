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
const React = __importStar(require("react"));
const translation_1 = require("../../../services/translation/translation");
const openExternal_1 = require("../../../services/externalProcess/openExternal");
const common_1 = require("./common");
const personalizedBannerService_1 = require("../../../services/marketing/personalizedBannerService");
const MarketingBanner = (props) => {
    let [uri, setUri] = React.useState("");
    let refresh = () => {
        let newUri = getImageUriByType(props.marketingBannerType);
        if (newUri) {
            setUri(`${newUri}?t=${Date.now()}`);
        }
    };
    React.useEffect(() => {
        let listenerID = personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.subscribe(refresh);
        refresh();
        return () => {
            listenerID && personalizedBannerService_1.personalizedBannerService.onMarketingBannersChanged.unsubscribeByID(listenerID);
        };
    }, [props.marketingBannerType]);
    return React.createElement("img", { className: "marketingBanner", src: uri, draggable: false, role: "complementary", onClick: () => openExternal_1.openExternal.open(props.specialsUri), alt: translation_1.translation.GENERAL__DRAWER__BROWSE_SPECIALS });
};
function getImageUriByType(bannerType) {
    let personaBanners = personalizedBannerService_1.personalizedBannerService.getPersonaBanners();
    if (!personaBanners) {
        return "";
    }
    return (bannerType === common_1.eMarketingBannerType.large) ? personaBanners.large.image
        : personaBanners.small.image;
}
exports.default = MarketingBanner;
