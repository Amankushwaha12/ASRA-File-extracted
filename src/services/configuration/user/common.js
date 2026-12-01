"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.canRunVersionManagerAutomatically = exports.USER_SETTINGS_ENTRY = void 0;
const osService_1 = require("../../os/osService");
const types_1 = require("../../os/types");
const common_1 = require("../../version/common");
const MAC_OS_VERSION_THAT_DOESNT_RUN_VERSION_MANAGER_AUTOMATICALLY = "10.10.5";
exports.USER_SETTINGS_ENTRY = "UserSettings";
function canRunVersionManagerAutomatically() {
    return osService_1.osService.osType === types_1.eOSType.windows || (0, common_1.compareVersions)(osService_1.osService.osVersion, (0, common_1.extractVersionFromString)(MAC_OS_VERSION_THAT_DOESNT_RUN_VERSION_MANAGER_AUTOMATICALLY)) > 0;
}
exports.canRunVersionManagerAutomatically = canRunVersionManagerAutomatically;
