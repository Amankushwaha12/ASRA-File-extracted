"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cryptoService = void 0;
class CryptoService {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    uuid() {
        return this.behaviour.uuid();
    }
}
exports.cryptoService = new CryptoService();
