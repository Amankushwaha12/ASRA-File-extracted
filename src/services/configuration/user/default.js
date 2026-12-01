"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_USER_SETTINGS = void 0;
const types_1 = require("./types");
const common_1 = require("../../../areas/products/offline/common");
const logger_1 = require("../../log/logger");
const osService_1 = require("../../os/osService");
const types_2 = require("../../theme/types");
const wavesData_1 = require("../waves/wavesData");
const en_us_1 = require("../../translation/translations/en_us");
exports.DEFAULT_USER_SETTINGS = {
    eula: {
        acceptedVersion: 0
    },
    recentlyUsed: {
        get offlineInstaller() {
            return (0, common_1.getDefaultTargetPath)();
        }
    },
    log: {
        get minLogCategory() {
            return logger_1.logger.minLogCategory;
        },
        get logsFolder() {
            return osService_1.osService.dumpPath;
        }
    },
    theme: {
        themeCategory: types_2.eThemeCategory.system
    },
    autoUpdate: {
        enabled: true
    },
    installation: {
        createShortcuts: true,
        licenseDevice: "",
        useLessDownloadProcesses: false,
        showSubscriptionSetup: true,
        get instrumentsDataFolder() {
            return osService_1.osService.concatPath(osService_1.osService.wavesDataPath, "Instrument Data", wavesData_1.wavesData.sampleLibrariesSuffix);
        }
    },
    userInterface: {
        interfaceLanguage: en_us_1.en_us.KEY,
        showTooltips: true
    },
    permissionFixer: {
        alwaysRun: false,
        lastRunVersion: 0
    },
    advancedMode: {
        showAdvancedSettings: false,
        useSingleID: false,
        handleRelatedProductsByDefault: true,
        enableBothSampleTypesInstallation: false,
        showSelectAllForAllProducts: false,
        warnOnOutdatedVersion: true,
        checkOSUsernameOnLaunch: true,
        showExitOnProcessDone: false,
        repositoryOverrides: {},
        useStyleOverrides: false,
        curlExternalParallel: false,
        remoteAssistance: false,
        allowVmRequiredProductsInstallation: false,
        allowAioRequiredProductsInstallation: false,
        disableBIInformationCollection: false,
        runVersionManagerAutomatically: false,
        get dynamicDataFolder() {
            return osService_1.osService.concatPath(osService_1.osService.internalCachePath, "data");
        }
    },
    adminMode: {
        linkTimeout: { value: 60, units: types_1.eAdminLinkTimeoutUnit.minutes }
    },
    systemId: {
        id: ''
    },
    tours: {
        welcomeVersion: 0
    },
    promotion: {
        dontShowAtbForVersion: 0,
        dontShowLv1UpdateVorVersion: 0
    },
    automation: {
        resetDeviceNamesOnSync: false
    }
};
