"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.instlWrapper = void 0;
const types_1 = require("../version/types");
const common_1 = require("./common");
const types_2 = require("../types");
const logger_1 = require("../log/logger");
const centralSettings_1 = require("../configuration/central/centralSettings");
class InstlWrapper {
    init(behaviour) {
        this.behaviour = behaviour;
        this.selectedRepoRevs = new Map();
        this.latestReposRevs = new Map();
        this.customErrorParams = new Map();
        for (let op of centralSettings_1.centralSettings.onlineProducts) {
            this.selectedRepoRevs.set(op.repositoryKey, common_1.LATEST_REPO_REV);
            this.latestReposRevs.set(op.repositoryKey, common_1.LATEST_REPO_REV);
        }
    }
    async getVersion() {
        if (!this.cachedVersion) {
            try {
                this.cachedVersion = await this.behaviour.getVersion();
            }
            catch (e) {
                let parsedError = types_2.CentralError.parse(e);
                logger_1.logger.error("InstlWrapper::getVersion failed", parsedError);
                this.cachedVersion = new types_1.Version(0, 0, 0, 0);
            }
        }
        return this.cachedVersion;
    }
    reportVersions(sessionData) {
        return this.behaviour.reportVersions(sessionData);
    }
    onlineInstall(installationProcess) {
        return this.behaviour.onlineInstall(installationProcess);
    }
    uninstall(installationProcess) {
        return this.behaviour.uninstall(installationProcess);
    }
    offlineInstall(installation, installEngineType) {
        return this.behaviour.offlineInstall(installation, installEngineType);
    }
    createInstaller(createInstaller) {
        return this.behaviour.createInstaller(createInstaller);
    }
    repair(repairProcess) {
        return this.behaviour.repair(repairProcess);
    }
    runVersionOrganizer(versionOrganizer) {
        return this.behaviour.runVersionOrganizer(versionOrganizer);
    }
    runPermissionFixer(permissionFixer) {
        return this.behaviour.runPermissionFixer(permissionFixer);
    }
    runCompleteCleanup(completeCleanup) {
        return this.behaviour.runCompleteCleanup(completeCleanup);
    }
    runClearDawCache(clearDawCache) {
        return this.behaviour.runClearDawCache(clearDawCache);
    }
    unloadRunningProcesses(unloadRunningProcesses) {
        return this.behaviour.unloadRunningProcesses(unloadRunningProcesses);
    }
    shutdownWls(shutdownWlsProcess) {
        return this.behaviour.shutdownWls(shutdownWlsProcess);
    }
    getInstlLocations() {
        return this.behaviour.getInstlLocations();
    }
    getRepoRev(repositoryVersion) {
        return this.selectedRepoRevs.get(repositoryVersion) || common_1.LATEST_REPO_REV;
    }
    setRepoRev(repositoryVersion, repoRev) {
        this.selectedRepoRevs.set(repositoryVersion, repoRev);
    }
    setLatestRepoRevs(latestReposRevs) {
        latestReposRevs.forEach((value, key) => this.latestReposRevs.set(key, value));
    }
    getLatestRepoRev(repositoryVersion) {
        return this.latestReposRevs.get(repositoryVersion) || common_1.LATEST_REPO_REV;
    }
    runBasicAction(updateProc, targetDir) {
        return this.behaviour.runBasicAction(updateProc, targetDir);
    }
}
exports.instlWrapper = new InstlWrapper();
