"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainInstallWle = void 0;
const electronMainPromiseBridge_1 = require("../../../async/bridge/electronMainPromiseBridge");
const osService_1 = require("../../../os/osService");
const types_1 = require("../../../version/types");
const common_1 = require("../../../version/common");
const wleService_1 = require("../../wleService");
const logger_1 = require("../../../log/logger");
const types_2 = require("../../../os/types");
const elevatedProcess_1 = require("../../../externalProcess/elevatedProcess");
const shellProcess_1 = require("../../../externalProcess/shellProcess");
const common_2 = require("../common");
const fs_1 = require("fs");
const types_3 = require("../../../types");
const WLE_BUNDLE_NAME = "WavesLicenseEngine.bundle";
class ElectronMainInstallWle {
    constructor(sourcePath, destinationPath) {
        this._shouldInstallWle = null;
        this.sourcePath = sourcePath;
        this.destinationPath = destinationPath;
        this.isWleInstalledRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_2.IS_WLE_INSTALLED, () => this.isWleInstalled());
        this.shouldInstallWleRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_2.SHOULD_INSTALL_WLE_REQUEST, () => this.shouldInstallWle());
        this.installWleRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_2.INSTALL_WLE_REQUEST, () => this.installOrUpdateWle());
    }
    static create() {
        return new ElectronMainInstallWle(osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "bin"), osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Modules"));
    }
    async isWleInstalled() {
        const installedWleLocation = osService_1.osService.concatPath(this.destinationPath, WLE_BUNDLE_NAME);
        return osService_1.osService.existsSync(installedWleLocation);
    }
    async shouldInstallWle() {
        let result = false;
        if (this._shouldInstallWle === null) {
            let installSourcePath = osService_1.osService.concatPath(this.sourcePath, WLE_BUNDLE_NAME);
            let destinationPath = osService_1.osService.concatPath(this.destinationPath, WLE_BUNDLE_NAME);
            if (osService_1.osService.existsSync(installSourcePath)) {
                let sourceVersion = await wleService_1.wleService.getVersion(installSourcePath);
                let destinationVersion = osService_1.osService.existsSync(destinationPath) ? await wleService_1.wleService.getVersion() : new types_1.Version(0, 0, 0, 0);
                result = (0, common_1.compareVersions)(sourceVersion, destinationVersion) > 0;
            }
        }
        else {
            result = this._shouldInstallWle;
        }
        return result;
    }
    async removeCachedWleBundlesFromUserCache() {
        let cacheRoot = osService_1.osService.wavesUserCachePath;
        if (!osService_1.osService.existsSync(cacheRoot)) {
            return;
        }
        try {
            let pattern = osService_1.osService.concatPath(cacheRoot, "**", WLE_BUNDLE_NAME);
            let paths = await osService_1.osService.search(pattern);
            paths.sort((a, b) => b.length - a.length);
            for (let p of paths) {
                try {
                    if (osService_1.osService.existsSync(p)) {
                        (0, fs_1.rmSync)(p, { recursive: true, force: true });
                    }
                }
                catch (e) {
                    logger_1.logger.warn(`${this.constructor.name}::removeCachedWleBundlesFromUserCache could not remove`, p, types_3.CentralError.parse(e));
                }
            }
        }
        catch (e) {
            logger_1.logger.warn(`${this.constructor.name}::removeCachedWleBundlesFromUserCache search failed`, types_3.CentralError.parse(e));
        }
    }
    async installOrUpdateWle(retry = false) {
        let result = false;
        let output = "";
        let installSourcePath = osService_1.osService.concatPath(this.sourcePath, WLE_BUNDLE_NAME);
        let destinationPath = osService_1.osService.concatPath(this.destinationPath, WLE_BUNDLE_NAME);
        await this.removeCachedWleBundlesFromUserCache();
        try {
            let delCmdName = osService_1.osService.osType === types_2.eOSType.mac ? "rm -R" : "rd /s /q";
            let copyCmdName = osService_1.osService.osType === types_2.eOSType.mac ? "cp -R" : "xcopy";
            let copyCmdOpts = osService_1.osService.osType === types_2.eOSType.windows ? "/E /I /H /K /Y" : "";
            let modulesPath = osService_1.osService.extractDirectory(destinationPath);
            let shouldCreateFolder = !osService_1.osService.existsSync(modulesPath);
            let shouldRemoveExisting = osService_1.osService.existsSync(destinationPath);
            let delCmd = `${delCmdName} "${destinationPath}"`;
            let copyCmd = `${copyCmdName} "${installSourcePath}" "${destinationPath}" ${copyCmdOpts}`;
            let outputDir = osService_1.osService.concatPath(osService_1.osService.dumpPath, "installWle");
            let extension = osService_1.osService.osType === types_2.eOSType.mac ? "sh" : "bat";
            let scriptName = `install-wle.${extension}`;
            let scriptPath = osService_1.osService.concatPath(outputDir, scriptName);
            let scriptHeader = osService_1.osService.osType === types_2.eOSType.mac ? "#!/bin/sh" : "@echo off\n";
            let scriptContent = `${scriptHeader}\n${shouldRemoveExisting ? `${delCmd}\n` : ''}${copyCmd}\n`;
            if (!osService_1.osService.existsSync(outputDir)) {
                osService_1.osService.makePathSync(outputDir);
            }
            osService_1.osService.writeFileSync(scriptPath, scriptContent, { mode: 0o755 });
            if (shouldCreateFolder) {
                osService_1.osService.makePathSync(modulesPath);
                logger_1.logger.info(`${this.constructor.name}::installOrUpdateWle copying WLE without elevated permissions`);
                output = await shellProcess_1.shellProcess.start(`"${scriptPath}"`);
            }
            else {
                logger_1.logger.info(`${this.constructor.name}::installOrUpdateWle copying WLE without elevated permissions (attempt #1)`);
                if (!retry) {
                    output = await shellProcess_1.shellProcess.start(`"${scriptPath}"`);
                }
                else {
                    logger_1.logger.info(`${this.constructor.name}::installOrUpdateWle copying WLE with elevated permissions (attempt #2)`);
                    output = await elevatedProcess_1.elevatedProcess.start(`"${scriptPath}"`);
                }
            }
            if (output.trim()) {
                logger_1.logger.log(`${this.constructor.name}::installOrUpdateWle live process output:\n${output}`);
            }
        }
        catch (e) {
            if (output.trim()) {
                logger_1.logger.log(`${this.constructor.name}::installOrUpdateWle live process output:\n${output}`);
            }
            if (!retry) {
                retry = true;
                logger_1.logger.error(`ElectronMainInstallWle::installOrUpdateWle copy failed, retrying`);
                return this.installOrUpdateWle(retry);
            }
            else {
                logger_1.logger.error(`ElectronMainInstallWle::installOrUpdateWle copy failed with error: ${JSON.stringify(e)}`);
                return false;
            }
        }
        result = osService_1.osService.existsSync(destinationPath);
        this._shouldInstallWle = !result;
        wleService_1.wleService.wleAvailable = true;
        return result;
    }
}
exports.ElectronMainInstallWle = ElectronMainInstallWle;
