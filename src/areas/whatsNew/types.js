"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.marketingToWhatsNewBanner = exports.marketingToWhatsNewProduct = void 0;
function marketingToWhatsNewProduct(source) {
    return {
        productName: source.ProductName,
        itemCode: source.ItemCode,
        fullPrice: source.FullPrice,
        salePrice: source.SalePrice,
        couponPrice: source.CouponPrice,
        discount: source.Discount,
        couponCode: source.CouponCode,
        thumbnail: source.Thumb,
        tagline: source.Tagline,
        documentUrlPath: source.DocumentUrlPath,
        documentPageDescription: source.DocumentPageDescription,
        skuId: source.SKUID,
        saleEndDate: source.SaleEndDate,
        reviewsTotal: source.ReviewsTotal,
        rating: source.Rating,
        includedInTiers: source.IncludedInTiers
    };
}
exports.marketingToWhatsNewProduct = marketingToWhatsNewProduct;
function marketingToWhatsNewBanner(source) {
    return {
        bannerDisplayName: source.BannerDisplayName,
        bannerContent: source.BannerContent,
        cssUrl: source.CSSURL
    };
}
exports.marketingToWhatsNewBanner = marketingToWhatsNewBanner;
