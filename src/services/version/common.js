"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.versionToString = exports.versionMajorMinorFixToString = exports.extractVersionFromString = exports.compareVersions = void 0;
const types_1 = require("./types");
function compareVersions(version1, version2) {
    let ver1 = [version1.major, version1.minor, version1.fix, version1.revision];
    let ver2 = [version2.major, version2.minor, version2.fix, version2.revision];
    let result = 0;
    let index = 0;
    while (index < ver1.length && result === 0) {
        result = ver1[index] - ver2[index];
        ++index;
    }
    return result;
}
exports.compareVersions = compareVersions;
function extractVersionFromString(version) {
    if (/err/i.test(version)) {
        return new types_1.Version(0, 0, 0, 0);
    }
    let versionDigits = version?.match(/(?<!\p{L})\d+(?!\p{L})/gu) || [];
    while (versionDigits.length < 4) {
        versionDigits.push("0");
    }
    return new types_1.Version(Number(versionDigits[0]), Number(versionDigits[1]), Number(versionDigits[2]), Number(versionDigits[3]));
}
exports.extractVersionFromString = extractVersionFromString;
function versionMajorMinorFixToString(version) {
    return `${version.major}.${version.minor}.${version.fix}`;
}
exports.versionMajorMinorFixToString = versionMajorMinorFixToString;
function versionToString(version) {
    return `${version.major}.${version.minor}.${version.fix}.${version.revision}`;
}
exports.versionToString = versionToString;
