"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.winVersions = exports.macVersions = void 0;
exports.macVersions = {
    "<13.0.0": { code: "Mountain Lion (or earlier)", version: "10.8" },
    ">=13.0.0 <13.4.0": { code: "Mavericks", version: "10.9" },
    ">=13.4.0 <14.0.0": { code: "Mavericks", version: "10.9.5" },
    ">=14.0.0 <14.5.0": { code: "Yosemite", version: "10.10" },
    ">=14.5.0 <15.0.0": { code: "Yosemite", version: "10.10.5" },
    ">=15.0.0 <15.6.0": { code: "El Capitan", version: "10.11" },
    ">=15.6.0 <16.0.0": { code: "El Capitan", version: "10.11.6" },
    ">=16.0.0 <16.6.0": { code: "Sierra", version: "10.12" },
    ">=16.6.0 <17.0.0": { code: "Sierra", version: "10.12.6" },
    ">=17.0.0 <17.5.0": { code: "High Sierra", version: "10.13" },
    ">=17.5.0 <17.6.0": { code: "High Sierra", version: "10.13.4" },
    ">=17.6.0 <17.7.0": { code: "High Sierra", version: "10.13.5" },
    ">=17.7.0 <18.0.0": { code: "High Sierra", version: "10.13.6" },
    ">=18.0.0 <18.2.0": { code: "Mojave", version: "10.14" },
    ">=18.2.0 <18.5.0": { code: "Mojave", version: "10.14.1" },
    ">=18.5.0 <18.6.0": { code: "Mojave Sierra", version: "10.14.4" },
    ">=18.6.0 <19.0.0": { code: "Catalina", version: "10.15.1" }
};
exports.winVersions = {
    "<6.0.6000": { code: "Windows 2003 (or earlier)", version: "5" },
    "6.0.6000 || 6.0.6002": { code: "Windows Vista", version: "6" },
    "6.0.6001": { code: "Windows Server 2008", version: "6" },
    "6.1.x": { code: "Windows 7", version: "7" },
    "6.2.x": { code: "Windows 8", version: "8" },
    "6.3.x": { code: "Windows 8.1", version: "8.1" }
};
