"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SplashInitialization = void 0;
const React = __importStar(require("react"));
const client_1 = require("react-dom/client");
const types_1 = require("../types");
const splash_1 = require("../../../areas/splash/splash");
const appInformationService_1 = require("../../appInformation/appInformationService");
const osService_1 = require("../../os/osService");
const nodeOSService_1 = require("../../os/behaviours/nodeOSService");
const logger_1 = require("../../log/logger");
const electronRendererDevToolsLogger_1 = require("../../log/behaviours/electronRendererDevToolsLogger");
const translation_1 = require("../../translation/translation");
const en_us_1 = require("../../translation/translations/en_us");
const userSettings_1 = require("../../configuration/user/userSettings");
const openExternal_1 = require("../../externalProcess/openExternal");
const splash_2 = require("../../splash/splash");
const electronSplashProcessSplashScreen_1 = require("../../splash/behaviours/electronSplashProcessSplashScreen");
const electronSplashProgress_1 = require("../../splash/behaviours/electronSplashProgress");
const autoupdate_1 = require("../../autoupdate/autoupdate");
const types_2 = require("../../types");
const electronRendererUpdate_1 = require("../../autoupdate/behaviours/electronRendererUpdate");
const failover_1 = require("../../failover/failover");
const electronRendererFailover_1 = require("../../failover/behaviours/electronRendererFailover");
const common_1 = require("../../failover/behaviours/common");
const electronRendererConsoleBridge_1 = require("../../log/behaviours/electronRendererConsoleBridge");
const electronRendererFileLogger_1 = require("../../log/behaviours/electronRendererFileLogger");
const electronRendererAppVersion_1 = require("../../appInformation/behaviours/electronRendererAppVersion");
const electronRendererAppPaths_1 = require("../../os/behaviours/helpers/electronRendererAppPaths");
const electronRendererQuitRelaunch_1 = require("../../os/behaviours/helpers/electronRendererQuitRelaunch");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const electronRendererExecuteProcess_1 = require("../../externalProcess/behaviours/electronRendererExecuteProcess");
const electronRendererLiveProcess_1 = require("../../externalProcess/behaviours/electronRendererLiveProcess");
const electronRendererPromiseBridge_1 = require("../../async/bridge/electronRendererPromiseBridge");
const common_2 = require("./common");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const electronCentralRemoteConfiguration_1 = require("../../configuration/remote/behaviours/electronCentralRemoteConfiguration");
const electronRendererLocalStorage_1 = require("../../persistence/behaviours/electronRendererLocalStorage");
const electronRendererUserSettings_1 = require("../../configuration/user/behaviours/electronRendererUserSettings");
const electronRendererSystemMetadata_1 = require("../../os/behaviours/helpers/electronRendererSystemMetadata");
const themeService_1 = require("../../theme/themeService");
const electronRendererTheme_1 = require("../../theme/behaviours/electronRendererTheme");
const electronRendererCreateSysInfo_1 = require("../../os/behaviours/helpers/electronRendererCreateSysInfo");
const elevatedProcess_1 = require("../../externalProcess/elevatedProcess");
const utils_1 = require("../../utils");
const smJobblessProccess_1 = require("../../externalProcess/behaviours/smJobblessProccess");
const adminProcess_1 = require("../../externalProcess/behaviours/adminProcess");
const electronRendererGetSize_1 = require("../../os/behaviours/helpers/electronRendererGetSize");
const electronRendererShellVersion_1 = require("../../os/behaviours/helpers/electronRendererShellVersion");
const electronRendererAppFocus_1 = require("../../os/behaviours/helpers/electronRendererAppFocus");
const cryptoService_1 = require("../../crypto/cryptoService");
const nodeCrypto_1 = require("../../crypto/behaviours/nodeCrypto");
const diagnosisSplashBehaviour_1 = require("../../diagnosis/behaviours/diagnosisSplashBehaviour");
const diagnostics_1 = require("../../diagnosis/diagnostics");
const diagnosisReportProcess_1 = require("../../centralProcesses/diagnosisReportProcess");
const types_3 = require("../../centralProcesses/types");
const dummyStyleOverrideBehaviour_1 = require("../../theme/behaviours/dummyStyleOverrideBehaviour");
const electronRendererOpenWithExternalProcess_1 = require("../../externalProcess/behaviours/electronRendererOpenWithExternalProcess");
const electronRendererProtocolURI_1 = require("../../protocolURI/behaviours/electronRendererProtocolURI");
const protocolURL_1 = require("../../protocolURI/protocolURL");
class SplashInitialization {
    async init() {
        let result = {
            status: types_1.eInitializationValidationResult.success,
            updateRequired: false,
            eulaRequired: true
        };
        try {
            logger_1.logger.addBehaviour(new electronRendererDevToolsLogger_1.ElectronRendererDevToolsLogger());
            translation_1.translation.addLanguages(en_us_1.en_us);
            logger_1.logger.critical("SplashInitialization::init start");
            let splashListenerID = await (new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_2.GET_WINDOW_ID)).send();
            shellProcess_1.shellProcess.init(new electronRendererExecuteProcess_1.ElectronRendererExecuteProcess(), new electronRendererLiveProcess_1.ElectronRendererLiveProcess(splashListenerID));
            osService_1.osService.init(new nodeOSService_1.NodeOSService(await electronRendererAppPaths_1.ElectronRendererAppPaths.create(), new electronRendererQuitRelaunch_1.ElectronRendererQuitRelaunch(), await electronRendererSystemMetadata_1.ElectronRendererSystemMetadata.create(), new electronRendererCreateSysInfo_1.ElectronRendererCreateSysInfo(), new electronRendererGetSize_1.ElectronRendererGetSize(), new electronRendererShellVersion_1.ElectronRendererShellVersion(), new electronRendererAppFocus_1.ElectronRendererAppFocus()));
            cryptoService_1.cryptoService.init(new nodeCrypto_1.NodeCrypto());
            elevatedProcess_1.elevatedProcess.init((0, utils_1.canRunHelperTool)() ? new smJobblessProccess_1.SmJobBlessProcess() : new adminProcess_1.AdminProcess());
            let protocolURIBehaviour = new electronRendererProtocolURI_1.ElectronRendererProtocolURI(splashListenerID);
            protocolURL_1.protocolURL.init(protocolURIBehaviour);
            (0, common_2.setRootElementClasses)();
            failover_1.failover.init(new electronRendererFailover_1.ElectronRendererFailover(splashListenerID, common_1.IS_SPLASH_ALIVE_REQUEST, common_1.IS_SPLASH_ALIVE_RESPONSE));
            appInformationService_1.appInformationService.init(await electronRendererAppVersion_1.ElectronRendererAppVersion.create());
            let userSettingsBehaviour = new electronRendererUserSettings_1.ElectronRendererUserSettings(splashListenerID);
            await userSettingsBehaviour.init();
            userSettings_1.userSettings.init(userSettingsBehaviour);
            themeService_1.themeService.init(new electronRendererTheme_1.ElectronRendererTheme(splashListenerID), new dummyStyleOverrideBehaviour_1.DummyStyleOverrideBehaviour());
            centralRemoteConfiguration_1.centralRemoteConfiguration.init(new electronCentralRemoteConfiguration_1.ElectronCentralRemoteConfiguration(), new electronRendererLocalStorage_1.ElectronRendererLocalStorage());
            logger_1.logger.minLogCategory = userSettings_1.userSettings.log.minLogCategory;
            logger_1.logger.addBehaviour(new electronRendererFileLogger_1.ElectronRendererFileLogger(splashListenerID));
            logger_1.logger.addBehaviour(new electronRendererConsoleBridge_1.ElectronRendererConsoleBridge(splashListenerID));
            translation_1.translation.activateTranslation(userSettings_1.userSettings.userInterface.interfaceLanguage);
            openExternal_1.openExternal.init(new electronRendererOpenWithExternalProcess_1.ElectronRendererOpenWithExternalProcess());
            splash_2.splashService.init(new electronSplashProcessSplashScreen_1.ElectronSplashProcessSplashScreen(splashListenerID), new electronSplashProgress_1.ElectronSplashProgress(splashListenerID));
            autoupdate_1.autoUpdate.init(new electronRendererUpdate_1.ElectronRendererUpdate(splashListenerID));
            diagnostics_1.diagnostics.init(new diagnosisSplashBehaviour_1.DiagnosisSplashBehaviour(splashListenerID));
            (0, client_1.createRoot)(document.querySelector("splash-root")).render(React.createElement(splash_1.Splash, null));
            logger_1.logger.critical("SplashInitialization::init completed");
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            logger_1.logger.error("SplashInitialization::init failed", parsedError);
            await new diagnosisReportProcess_1.DiagnosisReportProcess({
                username: '', userGuid: '', timeToken: '', loggedIn: true
            }, types_3.eCentralProcessSource.stabilityReport).perform();
        }
        return result;
    }
    terminate() {
    }
}
exports.SplashInitialization = SplashInitialization;
