"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WinExtractDriveFromPath = void 0;
class WinExtractDriveFromPath {
    extractDriveSync(path) {
        let matches = /^[a-zA-Z]:\\/.exec(path.replaceAll("//", "\\"));
        return matches && matches.length ? matches[0] : "C:\\";
    }
}
exports.WinExtractDriveFromPath = WinExtractDriveFromPath;
