"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.instlActionFactory = exports.eInstlActionPhase = void 0;
const types_1 = require("../types");
const types_2 = require("../../../types");
const common_1 = require("../common");
const translation_1 = require("../../../../translation/translation");
const utils_1 = require("../../../../utils");
const createInstallerActions_1 = require("./createInstallerActions");
const reportVersionAction_1 = require("./reportVersionAction");
const onlineInstallAction_1 = require("./onlineInstallAction");
const offlineInstallActions_1 = require("./offlineInstallActions");
const uninstallActions_1 = require("./uninstallActions");
const versionOrganizerAction_1 = require("./versionOrganizerAction");
const permissionFixerAction_1 = require("./permissionFixerAction");
const completeCleanupAction_1 = require("./completeCleanupAction");
const clearDawCacheAction_1 = require("./clearDawCacheAction");
const syncFilesAction_1 = require("./syncFilesAction");
const testInstlAction_1 = require("./testInstlAction");
const unloadRunningProcessesAction_1 = require("./unloadRunningProcessesAction");
const shutdownWlsAction_1 = require("./shutdownWlsAction");
class InstlActionFactory {
    create(actionType, installEngine, domainName, accessParameters, repositoryMajorVersion, cacheDir = "", phase = eInstlActionPhase.none) {
        if (installEngine !== types_2.eInstallEngineType.latest && common_1.INSTL_ACTIONS_THAT_REQUIRE_INTERNET_CONNECTION.includes(actionType)) {
            throw new Error(`${translation_1.translation.PRODUCTS__ERROR__UNSUPPORTED_INSTALL_ENGINE_FOR_ACTION} ${(0, utils_1.enumValueToString)(types_1.eInstlActionType, actionType)})`);
        }
        let result;
        let id = (0, common_1.getActionID)(repositoryMajorVersion, phase);
        switch (actionType) {
            case types_1.eInstlActionType.createInstallerSync:
                result = new createInstallerActions_1.CreateInstallerSyncAction(id, domainName, cacheDir, accessParameters, repositoryMajorVersion, phase);
                break;
            case types_1.eInstlActionType.createInstallerCopy:
                result = new createInstallerActions_1.CreateInstallerCopyAction(id, domainName, cacheDir, accessParameters, repositoryMajorVersion);
                break;
            case types_1.eInstlActionType.reportVersions:
                result = new reportVersionAction_1.ReportVersionAction(id, domainName, accessParameters, repositoryMajorVersion);
                break;
            case types_1.eInstlActionType.onlineInstall:
                result = new onlineInstallAction_1.OnlineInstallAction(id, domainName, accessParameters, repositoryMajorVersion, phase);
                break;
            case types_1.eInstlActionType.offlineInstall:
                result = installEngine === types_2.eInstallEngineType.latest ? new offlineInstallActions_1.LatestOfflineInstallAction(id, cacheDir, repositoryMajorVersion) : new offlineInstallActions_1.LegacyInstallFromFolder(id, cacheDir, repositoryMajorVersion);
                break;
            case types_1.eInstlActionType.uninstall:
                result = installEngine === types_2.eInstallEngineType.latest ? new uninstallActions_1.LatestUninstallAction(id, repositoryMajorVersion) : new uninstallActions_1.LegacyUninstallAction(id, repositoryMajorVersion);
                break;
            case types_1.eInstlActionType.versionOrganizer:
                result = new versionOrganizerAction_1.VersionOrganizerAction(id);
                break;
            case types_1.eInstlActionType.permissionFixer:
                result = new permissionFixerAction_1.PermissionFixerAction(id);
                break;
            case types_1.eInstlActionType.completeCleanup:
                result = new completeCleanupAction_1.CompleteCleanupAction(id);
                break;
            case types_1.eInstlActionType.clearDawCache:
                result = new clearDawCacheAction_1.ClearDawCacheAction(id);
                break;
            case types_1.eInstlActionType.syncFiles:
                result = new syncFilesAction_1.SyncFilesAction(id, domainName, accessParameters, repositoryMajorVersion);
                break;
            case types_1.eInstlActionType.unloadProcesses:
                result = new unloadRunningProcessesAction_1.UnloadRunningProcessesAction(id);
                break;
            case types_1.eInstlActionType.shutdownWls:
                result = new shutdownWlsAction_1.ShutdownWlsAction(id);
                break;
            case types_1.eInstlActionType.testInstl:
                result = new testInstlAction_1.TestInstlAction(id, cacheDir);
                break;
            default:
                throw new Error("InstlActionFactory::create unknown type");
        }
        return result;
    }
}
var eInstlActionPhase;
(function (eInstlActionPhase) {
    eInstlActionPhase["none"] = "";
    eInstlActionPhase["installProducts"] = "products";
    eInstlActionPhase["installSamples"] = "samples";
    eInstlActionPhase["shutdownWls"] = "shutdownWls";
})(eInstlActionPhase || (exports.eInstlActionPhase = eInstlActionPhase = {}));
exports.instlActionFactory = new InstlActionFactory();
