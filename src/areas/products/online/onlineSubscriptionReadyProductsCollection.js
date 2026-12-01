"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnlineSubscriptionReadyProductsCollection = void 0;
const types_1 = require("../../../products/types");
const baseOnlineBrowsableProductCollection_1 = require("./baseOnlineBrowsableProductCollection");
const common_1 = require("../common");
const subscriptionUpdates_1 = require("../../subscription/shared/subscriptionUpdates");
const session_1 = require("../../../session/session");
const types_2 = require("../../../services/configuration/central/types");
class OnlineSubscriptionReadyProductsCollection extends baseOnlineBrowsableProductCollection_1.BaseOnlineBrowsableProductCollection {
    shouldAddProductToInternalProducts(product) {
        return !product.isHidden && (product.availability !== types_1.eAvailability.internal || (0, common_1.doesProductHasBinaryUpdate)(product));
    }
    getNewContentKeys(products, connectedDevices) {
        let newContentKeys = new Set();
        let lv1NewVersion = session_1.session.getLv1NewVersionProduct(products);
        if (lv1NewVersion) {
            newContentKeys.add(`${lv1NewVersion.name}_${lv1NewVersion.majorVersion}`);
        }
        let ownsSubscription = products.some(p => [types_2.eSubscriptionTier.full, types_2.eSubscriptionTier.partial].includes(p.sbsTierType) && p.isLicensedForUser(session_1.session.currentUserGuid));
        if (ownsSubscription) {
            (0, subscriptionUpdates_1.computeSubscriptionUpdates)(products, connectedDevices).newContent.forEach(p => newContentKeys.add(`${p.name}_${p.majorVersion}`));
        }
        return newContentKeys;
    }
    hasUnselectedWithCurrentFilter() {
        return this.internalProducts.some(p => p.metadata.filterHit && !p.metadata.selected && p.metadata.installable);
    }
}
exports.OnlineSubscriptionReadyProductsCollection = OnlineSubscriptionReadyProductsCollection;
