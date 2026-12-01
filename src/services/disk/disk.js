"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.disk = void 0;
class Disk {
    init(freeDiskSpaceBehaviour, extractDriveBehaviour) {
        this.freeDiskSpaceBehaviour = freeDiskSpaceBehaviour;
        this.extractDriveBehaviour = extractDriveBehaviour;
    }
    getFreeSpaceGB(path) {
        return this.freeDiskSpaceBehaviour.getFreeSpaceGB(path);
    }
    areSameDriveSync(source, target) {
        return this.extractDriveSync(source) === this.extractDriveSync(target);
    }
    extractDriveSync(path) {
        return this.extractDriveBehaviour.extractDriveSync(path);
    }
}
exports.disk = new Disk();
