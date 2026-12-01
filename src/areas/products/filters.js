"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getOfflineProductsFilter = exports.getCustomInstallFilter = exports.getOnlineProductsFilter = void 0;
const types_1 = require("./types");
const types_2 = require("../shared/types");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const common_1 = require("../shared/common");
function getOnlineProductsFilter(maxKnownVersion) {
    return {
        group: types_1.eProductsGroupType.myProducts,
        licensed: false,
        installed: false,
        activated: false,
        actionRequired: false,
        existOnThisMachine: false,
        sorting: {
            sortType: types_1.eProductsViewSortType.name,
            direction: types_2.eSortDirection.asc
        },
        versionOrApplication: {
            [types_1.eProductsGroupType.myProducts]: (0, common_1.GetEmptyProductFilter)(),
            [types_1.eProductsGroupType.creativeAccess]: { showSoundGridApplications: false, showPlugins: [], showPluginSubscriptions: true, showApplicationSubscriptions: false, showUpdates: false, showMainLicenses: false, showSecondLicenses: false },
            [types_1.eProductsGroupType.applications]: { showSoundGridApplications: true, showPlugins: [], showPluginSubscriptions: false, showApplicationSubscriptions: true, showUpdates: false, showMainLicenses: false, showSecondLicenses: false },
            [types_1.eProductsGroupType.allProducts]: { showSoundGridApplications: true, showPlugins: [maxKnownVersion || centralSettings_1.centralSettings.onlineProducts.at(-1)?.repositoryKey || centralSettings_1.centralSettings.maxReleasedVersion],
                showApplicationSubscriptions: false, showPluginSubscriptions: true, showUpdates: false, showMainLicenses: false, showSecondLicenses: false },
            [types_1.eProductsGroupType.uninstall]: (0, common_1.GetEmptyProductFilter)(),
            [types_1.eProductsGroupType.offline]: (0, common_1.GetEmptyProductFilter)()
        }
    };
}
exports.getOnlineProductsFilter = getOnlineProductsFilter;
function getCustomInstallFilter() {
    let result = getOnlineProductsFilter();
    result = { ...result, group: types_1.eProductsGroupType.allProducts };
    return result;
}
exports.getCustomInstallFilter = getCustomInstallFilter;
function getOfflineProductsFilter() {
    return {
        group: types_1.eProductsGroupType.offline,
        licensed: false,
        installed: false,
        activated: false,
        actionRequired: false,
        existOnThisMachine: false,
        sorting: {
            sortType: types_1.eProductsViewSortType.name,
            direction: types_2.eSortDirection.asc
        },
        versionOrApplication: {
            [types_1.eProductsGroupType.myProducts]: (0, common_1.GetEmptyProductFilter)(),
            [types_1.eProductsGroupType.allProducts]: (0, common_1.GetEmptyProductFilter)(),
            [types_1.eProductsGroupType.offline]: (0, common_1.GetEmptyProductFilter)()
        }
    };
}
exports.getOfflineProductsFilter = getOfflineProductsFilter;
