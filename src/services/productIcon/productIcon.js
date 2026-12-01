"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productIcon = void 0;
class ProductIcon {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    get onIconResolved() {
        return this.behaviour.onIconResolved;
    }
    getCurrentIcon(productImageFileName) {
        return this.behaviour.getCurrentIcon(productImageFileName);
    }
    isResolved(productImageFileName) {
        return this.behaviour.isResolved(productImageFileName);
    }
    get logo() {
        return this.behaviour.logo;
    }
}
exports.productIcon = new ProductIcon();
