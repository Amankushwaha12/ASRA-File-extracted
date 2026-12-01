"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.waitForInstallerExe = exports.installAppFromDmg = exports.isInstallerNewerThanApp = exports.LEGACY_INSTALLER_BINARIES_FOLDER = exports.LEGACY_METADATA_FILE_NAME = exports.INSTALLER_BINARIES_FOLDER = exports.INSTALLER_METADATA_FILE_NAME = exports.INSTALLER_METADATA_FILE_EXTENSION_WITH_DOT = exports.INSTALLER_METADATA_FILE_EXTENSION = void 0;
const types_1 = require("../version/types");
const appInformationService_1 = require("../appInformation/appInformationService");
const common_1 = require("../version/common");
const shellProcess_1 = require("../externalProcess/shellProcess");
const logger_1 = require("../log/logger");
exports.INSTALLER_METADATA_FILE_EXTENSION = "cen";
exports.INSTALLER_METADATA_FILE_EXTENSION_WITH_DOT = `.${exports.INSTALLER_METADATA_FILE_EXTENSION}`;
exports.INSTALLER_METADATA_FILE_NAME = `install${exports.INSTALLER_METADATA_FILE_EXTENSION_WITH_DOT}`;
exports.INSTALLER_BINARIES_FOLDER = "Data";
exports.LEGACY_METADATA_FILE_NAME = "availableProducts.json";
exports.LEGACY_INSTALLER_BINARIES_FOLDER = "Installers";
function isInstallerNewerThanApp(offlineInstaller) {
    const versionArray = offlineInstaller.metadata.centralVersion.split(".");
    const [a = 0, b = 0, c = 0, d = 0] = versionArray.map(v => parseInt(v, 10));
    const versionTuple = [a, b, c, d];
    const installerVersion = new types_1.Version(...versionTuple);
    const appVersion = appInformationService_1.appInformationService.version;
    return (0, common_1.compareVersions)(installerVersion, appVersion) > 0;
}
exports.isInstallerNewerThanApp = isInstallerNewerThanApp;
async function installAppFromDmg(dmgPath) {
    const appName = appInformationService_1.appInformationService.name;
    const cmd = `
	    set -e
	    MOUNT_POINT=$(hdiutil attach "${dmgPath}" -nobrowse -readonly | sed -n 's/.*\\(\\/Volumes\\/.*\\)/\\1/p' | tail -1)
	    trap 'hdiutil detach "$MOUNT_POINT" -quiet >/dev/null 2>&1 || true' EXIT
	    rm -Rf "/Applications/${appName}.app"
	    cp -R "$MOUNT_POINT/${appName}.app" /Applications/
	`;
    logger_1.logger.info(`installAppFromDmg: ${cmd}`);
    return shellProcess_1.shellProcess.start(cmd);
}
exports.installAppFromDmg = installAppFromDmg;
function waitForInstallerExe(installerExe) {
    return new Promise((resolve, reject) => {
        const maxWaitMs = 2 * 60 * 1000;
        const intervalMs = 2000;
        const startTime = Date.now();
        const timer = setInterval(() => {
            if (Date.now() - startTime > maxWaitMs) {
                clearInterval(timer);
                logger_1.logger.warn(`waitForInstallerThenQuit Installer did not start within timeout; not quitting.`);
                resolve(false);
                return;
            }
            shellProcess_1.shellProcess.start(`tasklist /FI "IMAGENAME eq ${installerExe}"`)
                .then(async (stdout) => {
                if (stdout.includes(installerExe)) {
                    clearInterval(timer);
                    logger_1.logger.log('Installer is running, quitting app...');
                    resolve(true);
                }
            })
                .catch((error) => {
                logger_1.logger.error('${this.constructor.name}::waitForInstallerThenQuit tasklist error:', error);
                reject();
            });
        }, intervalMs);
    });
}
exports.waitForInstallerExe = waitForInstallerExe;
