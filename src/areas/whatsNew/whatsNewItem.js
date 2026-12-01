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
exports.WhatsNewItem = void 0;
const React = __importStar(require("react"));
const utils_1 = require("../../services/utils");
const translation_1 = require("../../services/translation/translation");
const openExternal_1 = require("../../services/externalProcess/openExternal");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const whatsNewCarousel_1 = require("./whatsNewCarousel");
const lodash_1 = require("lodash");
const MAX_RATING_STARS = 5;
const ONE_STAR_PERCENTAGE = 100 / MAX_RATING_STARS;
const STAR_FRACTION_RANGE_FROM = 6;
const STAR_FRACTION_RANGE_SIZE = 8;
const WhatsNewItem = (props) => {
    const splitPrice = (price) => price.toString().split(".").map(n => parseInt(n).toLocaleString('en-US'));
    let info = props.info;
    let productPageUrl = wavesData_1.wavesData.getWhatsNewProductPage(info.documentUrlPath);
    let addToCartUrl = wavesData_1.wavesData.getWhatsNewAddToCart(info.skuId);
    let subscribeUrl = wavesData_1.wavesData.getWhatsNewSubscribe(info.skuId);
    let customerPrice = info.couponPrice || info.salePrice;
    let salePriceParts = splitPrice(info.salePrice);
    let customerPriceParts = splitPrice(customerPrice);
    let hasDiscount = customerPrice !== info.fullPrice;
    let showOnSale = !!info.couponPrice && info.salePrice !== info.fullPrice;
    let saving = hasDiscount && 100 - Math.round(customerPrice / info.fullPrice * 100);
    let includedInTiers = info.includedInTiers ?? [];
    let addToCartLabel = (0, utils_1.stringFormat)("%s, %s, %s$, %s", info.productName, info.tagline || "", customerPrice.toString(), translation_1.translation.WHATS_NEW__ITEM__ADD_TO_CART);
    let includedInId = (0, lodash_1.uniqueId)("lblIncludedIn");
    return React.createElement(React.Fragment, null,
        React.createElement("a", { className: "thumbnail", onClick: () => openExternal_1.openExternal.open(productPageUrl) },
            React.createElement("img", { src: info.thumbnail, alt: (0, utils_1.stringFormat)(translation_1.translation.WHATS_NEW__ITEM__IMAGE_ALT, info.productName) })),
        React.createElement("div", { className: "productName" },
            React.createElement("a", { onClick: () => openExternal_1.openExternal.open(productPageUrl) }, info.productName)),
        React.createElement("div", { className: "description" }, info.tagline),
        React.createElement("div", { className: "rating" }, !!info.rating && React.createElement("a", { onClick: () => openExternal_1.openExternal.open(productPageUrl) },
            React.createElement("div", { className: "starRating" },
                React.createElement("div", { className: "starRatingContent", style: {
                        width: `${getStarRatingWidth(info.rating)}%`
                    } })),
            React.createElement("div", { className: "numRatings" },
                "(",
                info.reviewsTotal,
                ")"))),
        React.createElement("div", { className: "pricing" },
            hasDiscount ?
                React.createElement("div", { className: "fullPrice" },
                    React.createElement("s", null,
                        "$",
                        info.fullPrice.toLocaleString('en-US')),
                    showOnSale && React.createElement("span", { className: "onSale" },
                        translation_1.translation.WHATS_NEW__ITEM__ON_SALE,
                        salePriceParts[0],
                        React.createElement("sup", null, salePriceParts[1])))
                : React.createElement("div", { className: "priceText" }, translation_1.translation.WHATS_NEW__ITEM__NOW),
            React.createElement("div", { className: "salePrice" },
                React.createElement("span", null,
                    "$",
                    customerPriceParts[0],
                    React.createElement("sup", null, customerPriceParts[1])),
                hasDiscount && React.createElement("span", { className: "discountBadge" },
                    React.createElement("span", { className: "triangle" }),
                    React.createElement("span", { className: "badgeContent" },
                        "SAVE ",
                        saving,
                        "%"))),
            !!info.couponCode && React.createElement("div", { className: "coupon" },
                translation_1.translation.WHATS_NEW__ITEM__WITH_COUPON,
                React.createElement("span", { className: "code" }, info.couponCode))),
        React.createElement("a", { className: "addToCart hotspotItem focusListItem", tabIndex: 0, "aria-label": addToCartLabel, href: "#", onClick: () => openExternal_1.openExternal.open(addToCartUrl), onFocus: () => props.onFocus?.() }, translation_1.translation.WHATS_NEW__ITEM__ADD_TO_CART),
        includedInTiers.length > 0 && React.createElement("div", { className: "includedIn", id: includedInId },
            (0, utils_1.stringFormat)(translation_1.translation.WHATS_NEW__ITEM__ALSO_INCLUDED_IN, info.includedInTiers.map(tier => whatsNewCarousel_1.WhatsNewCarousel.sTierNames.get(tier)?.replace("Waves ", ""))
                .join(translation_1.translation.WHATS_NEW__ITEM__TIER_NAME_SEPARATOR)),
            React.createElement("a", { className: "subscribe hotspotItem", tabIndex: 0, "aria-labelledby": includedInId, href: "#", onClick: () => openExternal_1.openExternal.open(subscribeUrl), onFocus: () => props.onFocus?.() }, translation_1.translation.WHATS_NEW__ITEM__SUBSCRIBE)));
};
exports.WhatsNewItem = WhatsNewItem;
function getStarRatingWidth(rating) {
    const int_part = Math.trunc(rating);
    const float_part = Number((rating - int_part).toFixed(2));
    const fixed_float_part = (float_part > 0) ? Math.round(float_part * STAR_FRACTION_RANGE_SIZE + STAR_FRACTION_RANGE_FROM) : 0;
    return int_part * ONE_STAR_PERCENTAGE + fixed_float_part;
}
