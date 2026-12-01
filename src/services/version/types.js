"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Version = void 0;
class Version {
    constructor(major, minor, fix, revision) {
        this.major = major;
        this.minor = minor;
        this.fix = fix;
        this.revision = revision;
    }
}
exports.Version = Version;
