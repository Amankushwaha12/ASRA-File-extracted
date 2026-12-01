"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hasPath = exports.OPEN_URI = void 0;
exports.OPEN_URI = "OPEN_URI";
function hasPath(url, expectedPath) {
    expectedPath = expectedPath?.toLocaleLowerCase();
    return url?.href?.split(/[\/?]/).some(el => el?.toLocaleLowerCase() === expectedPath);
}
exports.hasPath = hasPath;
