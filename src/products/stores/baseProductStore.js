"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseProductStore = void 0;
class BaseProductStore {
    init(storageBehaviour) {
        this.storageBehaviour = storageBehaviour;
    }
    clear() {
        this.keys.forEach(key => this.storageBehaviour.removeItem(key));
    }
}
exports.BaseProductStore = BaseProductStore;
