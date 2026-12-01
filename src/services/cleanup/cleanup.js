"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cleanup = void 0;
class Cleanup {
    init(clearWavesCacheBehaviour) {
        this.clearWavesCacheBehaviour = clearWavesCacheBehaviour;
    }
    clearWavesCache() {
        return this.clearWavesCacheBehaviour.clearWavesCache();
    }
    resetPermissions() {
        return this.clearWavesCacheBehaviour.resetPermissions();
    }
    getPreservedCacheFolders() {
        return this.clearWavesCacheBehaviour.getPreservedCacheFolders();
    }
}
exports.cleanup = new Cleanup();
