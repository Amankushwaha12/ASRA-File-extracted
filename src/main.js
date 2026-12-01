"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const logger_1 = require("./services/log/logger");
const mainInitialization_1 = require("./services/initialization/behaviours/mainInitialization");
const types_1 = require("./services/initialization/types");
const fileAssociation_1 = require("./services/fileAssociation/fileAssociation");
const types_2 = require("./services/types");
const utils_1 = require("./services/utils");
const common_1 = require("./services/failover/common");
const failover_1 = require("./services/failover/failover");
const electronMainErrorCommon_1 = require("./services/error/behaviours/electronMainErrorCommon");
const common_2 = require("./services/initialization/behaviours/common");
const protocolURL_1 = require("./services/protocolURI/protocolURL");
const common_3 = require("./services/os/behaviours/common");
require("./services/global/security");
require("./services/global/touchFixer");
let mainWindow;
let splashWindow;
let initBehaviour;
let tempExternalOpenRequests = [];
let singleInstanceLock = electron_1.app.requestSingleInstanceLock();
if (!singleInstanceLock) {
    electron_1.app.quit();
}
else {
    electron_1.app.on("second-instance", (_event, _argv) => restoreAndWindow());
    process.env.NODE_ENV ||= "production";
    process.env.VENDOR_NAME = "Waves Audio";
    process.env.APPLICATION_NAME = "Waves Central";
    process.env.INITIAL_CWD = process.cwd();
    process.env.CENTRAL_APP_PATH = electron_1.app.getAppPath();
    if (process.platform !== common_3.NODE_MAC_PROCESS_PLATFORM) {
        electron_1.app.setAppUserModelId(process.env.APPLICATION_NAME);
    }
    electron_1.app.on("open-file", pushPathToBacklog);
    electron_1.app.on("open-url", pushPathToBacklog);
    electron_1.protocol.registerSchemesAsPrivileged([{
            scheme: common_2.CENTRAL_CUSTOM_PROTOCOL, privileges: {
                standard: true,
                supportFetchAPI: true
            }
        }]);
    electron_1.app.commandLine.appendSwitch('disable-features', 'WidgetLayering');
    electron_1.app.once("ready", init);
    electron_1.app.on("certificate-error", (error) => logger_1.logger.error("Main::certificate-error", error));
    electron_1.app.on("window-all-closed", () => {
        electron_1.app.quit();
    });
    electron_1.app.on("before-quit", _e => {
        logger_1.logger.info("main:: before-quit was closed from the doc?", !!mainWindow);
        mainWindow = null;
        splashWindow = null;
        try {
            initBehaviour?.terminate();
        }
        catch (e) {
        }
        electron_1.app.removeAllListeners();
    });
    electron_1.app.on("render-process-gone", e => logger_1.logger.error("Main:: renderer-process-crashed", types_2.CentralError.parse(e), e));
    process.on("uncaughtException", (0, utils_1.unhandledErrorLogger)("main"));
    process.on("unhandledRejection", (0, utils_1.unhandledRejectionLogger)("main"));
}
async function init() {
    logger_1.logger.verbose("Main::init you are running Central from the command line");
    try {
        initBehaviour = new mainInitialization_1.MainInitialization();
        let initResult = await initBehaviour.init();
        switch (initResult.status) {
            case types_1.eInitializationValidationResult.failedValidation:
                logger_1.logger.critical("Main:init has failed to initialize", types_1.eInitializationValidationResult[initResult.status], initResult.errorMessage);
                (0, electronMainErrorCommon_1.showErrorDialogAndExitCentral)(initResult.errorMessage);
                return;
            case types_1.eInitializationValidationResult.failedSilent:
                logger_1.logger.critical("Main:init has failed to initialize", types_1.eInitializationValidationResult[initResult.status], initResult.errorMessage);
                electron_1.app.exit(types_1.eInitializationValidationResult.failedSilent);
                return;
            case types_1.eInitializationValidationResult.failedGeneric:
                logger_1.logger.critical("Main:init has failed to initialize", types_1.eInitializationValidationResult[initResult.status], initResult.errorMessage);
                let res = await (0, electronMainErrorCommon_1.showDialogWithButtons)(`${electron_1.app.name} could not be launched, we have created a log file`, "", ["Contact support"], 1);
                if (res === 0) {
                    await electron_1.shell.openExternal("https://www.waves.com/contact-us?utm_source=Waves-Central&utm_medium=referral&utm_campaign=central-failed-to-launch-button");
                    electron_1.app.exit(types_1.eInitializationValidationResult.failedGeneric);
                }
                return;
            case types_1.eInitializationValidationResult.aborted:
                logger_1.logger.critical("Main:init user aborted");
                electron_1.app.quit();
                return;
            case types_1.eInitializationValidationResult.restarting:
                logger_1.logger.critical("Main::init app is restarting, but for some reason it hit app.quit");
                electron_1.app.quit();
                return;
            case types_1.eInitializationValidationResult.restartRequired:
                electron_1.app.relaunch();
                return;
            case types_1.eInitializationValidationResult.success:
                mainWindow = initResult.mainWindow;
                splashWindow = initResult.splashWindow;
                break;
            default:
                break;
        }
        if (mainWindow) {
            mainWindow.on("close", () => {
                logger_1.logger.info("Main:: mainWindow is closing...");
            });
            mainWindow.on("closed", () => {
                logger_1.logger.info("Main:: mainWindow is closed");
                if (mainWindow && !mainWindow.isDestroyed()) {
                    mainWindow.removeAllListeners();
                    mainWindow.webContents.removeAllListeners();
                }
                mainWindow = null;
                splashWindow && !splashWindow.isDestroyed() && splashWindow.close();
            });
            mainWindow.on("unresponsive", async () => {
                logger_1.logger.warn("Main:: mainWindow:unresponsive reported unresponsive");
                let isMainWindowAlive = false;
                try {
                    await (0, utils_1.sleep)(common_1.SALVAGE_TIMEOUT_MS);
                    if (!mainWindow) {
                        return;
                    }
                    isMainWindowAlive = await failover_1.failover.isRendererAlive();
                }
                catch (e) {
                    let parsedError = types_2.CentralError.parse(e);
                    logger_1.logger.error("Main:: mainWindow:unresponsive can't check status", parsedError);
                }
                if (!isMainWindowAlive && !!mainWindow) {
                    logger_1.logger.error("Main:: mainWindow:unresponsive is not alive, alerting user");
                    (0, electronMainErrorCommon_1.showErrorDialogAndExitCentral)(`${electron_1.app.name} has become unresponsive, if the problem continue please contact Waves Tech Support`);
                }
            });
        }
        if (splashWindow) {
            splashWindow.on("close", () => {
                logger_1.logger.info("Main:: splash window is closing");
            });
            splashWindow.on("closed", () => {
                logger_1.logger.info("Main:: splash window is closed");
                splashWindow && !splashWindow.isDestroyed() && splashWindow.removeAllListeners();
                splashWindow = null;
                mainWindow && !mainWindow.isDestroyed() && mainWindow.close();
            });
        }
        electron_1.app.removeListener("open-file", pushPathToBacklog);
        electron_1.app.removeListener("open-url", pushPathToBacklog);
        if (tempExternalOpenRequests.length > 0) {
            let last = tempExternalOpenRequests.at(-1);
            if (/^[\w-]+:\/\//.test(last)) {
                protocolURL_1.protocolURL.onOpenProtocolURL.notify(new URL(last));
            }
            else {
                fileAssociation_1.fileAssociation.onOpenFileRequest.notify(last);
            }
        }
    }
    catch (e) {
        logger_1.logger.critical("Main:init has failed. and will be terminated", types_2.CentralError.parse(e));
        electron_1.app.quit();
    }
}
function restoreAndWindow() {
    if (!mainWindow) {
        return;
    }
    mainWindow.isMinimized() && mainWindow.restore();
    mainWindow.focus();
}
function pushPathToBacklog(event, path) {
    event.preventDefault();
    tempExternalOpenRequests.push(path);
}
