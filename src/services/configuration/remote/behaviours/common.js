"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EMPTY_SERVER_INFO_RESULT = void 0;
const common_1 = require("../../../version/common");
exports.EMPTY_SERVER_INFO_RESULT = {
    version: (0, common_1.extractVersionFromString)("0"),
    isActive: false,
    description: "",
    maxReleasedVersion: 0,
    studioVerseVersionID: 0,
    svMixUnlockVersionID: 0,
    illugenVersionID: 0,
    nksMappingsVersionID: 0,
    lv1ReleasedVersion: 0,
    lv1VersionID: 0
};
