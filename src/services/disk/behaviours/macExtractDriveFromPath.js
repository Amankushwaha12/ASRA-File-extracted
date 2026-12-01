"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MacExtractDriveFromPath = void 0;
class MacExtractDriveFromPath {
    extractDriveSync(path) {
        let matches = /^\/Volumes\/([^/]*)/.exec(path);
        return matches && matches.length > 1 ? matches[1] : "/";
    }
}
exports.MacExtractDriveFromPath = MacExtractDriveFromPath;
