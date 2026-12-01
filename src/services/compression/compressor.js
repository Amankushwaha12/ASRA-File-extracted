"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.compressor = void 0;
class Compressor {
    init(compressBehaviour, decompressBehaviour) {
        this.compressBehaviour = compressBehaviour;
        this.decompressBehaviour = decompressBehaviour;
    }
    compress(options) {
        return this.compressBehaviour.compress(options);
    }
    decompress(options) {
        return this.decompressBehaviour.decompress(options);
    }
}
exports.compressor = new Compressor();
