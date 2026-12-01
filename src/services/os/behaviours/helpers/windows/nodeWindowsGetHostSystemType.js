"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeWindowsGetHostSystemType = void 0;
const fs_1 = require("fs");
class NodeWindowsGetHostSystemType {
    getHostType(filePath, metadata) {
        if (metadata.isVenue) {
            return 'Venue';
        }
        if ((0, fs_1.existsSync)(filePath)) {
            const files = (0, fs_1.readdirSync)(filePath);
            const filename = files.find((f) => f.endsWith('.model'));
            if (filename) {
                return filename
                    .replace('.model', '')
                    .slice(0, 20);
            }
        }
        return null;
    }
}
exports.NodeWindowsGetHostSystemType = NodeWindowsGetHostSystemType;
