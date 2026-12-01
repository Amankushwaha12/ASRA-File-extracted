"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeCrypto = void 0;
const crypto_1 = require("crypto");
class NodeCrypto {
    uuid() {
        return (0, crypto_1.randomUUID)();
    }
}
exports.NodeCrypto = NodeCrypto;
