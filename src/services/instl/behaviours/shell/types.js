"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INDEX_FILES_TO_BE_UPDATED_BY_MAJOR_VERSION = exports.eInstlActionType = void 0;
var eInstlActionType;
(function (eInstlActionType) {
    eInstlActionType[eInstlActionType["reportVersions"] = 0] = "reportVersions";
    eInstlActionType[eInstlActionType["onlineInstall"] = 1] = "onlineInstall";
    eInstlActionType[eInstlActionType["offlineInstall"] = 2] = "offlineInstall";
    eInstlActionType[eInstlActionType["createInstallerSync"] = 3] = "createInstallerSync";
    eInstlActionType[eInstlActionType["createInstallerCopy"] = 4] = "createInstallerCopy";
    eInstlActionType[eInstlActionType["uninstall"] = 5] = "uninstall";
    eInstlActionType[eInstlActionType["versionOrganizer"] = 6] = "versionOrganizer";
    eInstlActionType[eInstlActionType["permissionFixer"] = 7] = "permissionFixer";
    eInstlActionType[eInstlActionType["completeCleanup"] = 8] = "completeCleanup";
    eInstlActionType[eInstlActionType["clearDawCache"] = 9] = "clearDawCache";
    eInstlActionType[eInstlActionType["syncFiles"] = 10] = "syncFiles";
    eInstlActionType[eInstlActionType["unloadProcesses"] = 11] = "unloadProcesses";
    eInstlActionType[eInstlActionType["shutdownWls"] = 12] = "shutdownWls";
    eInstlActionType[eInstlActionType["testInstl"] = 13] = "testInstl";
})(eInstlActionType || (exports.eInstlActionType = eInstlActionType = {}));
exports.INDEX_FILES_TO_BE_UPDATED_BY_MAJOR_VERSION = new Map([
    [
        10,
        [
            "V10/index.yaml",
            "V10/bookkeeping/index.yaml",
            "V10/bookkeeping/160/index.yaml",
        ]
    ]
]);
