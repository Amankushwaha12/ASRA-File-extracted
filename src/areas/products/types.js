"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eSoftwareInstallOptions = exports.eInstallUpdates = exports.eAlreadyExistInstallerInPath = exports.eInstallationConfirmationStatus = exports.eProductsViewSortType = exports.eProductsGroupType = void 0;
var eProductsGroupType;
(function (eProductsGroupType) {
    eProductsGroupType["myProducts"] = "myProducts";
    eProductsGroupType["creativeAccess"] = "creativeAccess";
    eProductsGroupType["applications"] = "applications";
    eProductsGroupType["allProducts"] = "allProducts";
    eProductsGroupType["uninstall"] = "uninstall";
    eProductsGroupType["offline"] = "offline";
})(eProductsGroupType || (exports.eProductsGroupType = eProductsGroupType = {}));
var eProductsViewSortType;
(function (eProductsViewSortType) {
    eProductsViewSortType[eProductsViewSortType["name"] = 0] = "name";
    eProductsViewSortType[eProductsViewSortType["status"] = 1] = "status";
    eProductsViewSortType[eProductsViewSortType["warrantyEndDate"] = 2] = "warrantyEndDate";
    eProductsViewSortType[eProductsViewSortType["licenseLocation"] = 3] = "licenseLocation";
    eProductsViewSortType[eProductsViewSortType["softwareStatus"] = 4] = "softwareStatus";
    eProductsViewSortType[eProductsViewSortType["licenseStatus"] = 5] = "licenseStatus";
    eProductsViewSortType[eProductsViewSortType["sampleLibraries"] = 6] = "sampleLibraries";
    eProductsViewSortType[eProductsViewSortType["uninstallStatus"] = 7] = "uninstallStatus";
})(eProductsViewSortType || (exports.eProductsViewSortType = eProductsViewSortType = {}));
var eInstallationConfirmationStatus;
(function (eInstallationConfirmationStatus) {
    eInstallationConfirmationStatus[eInstallationConfirmationStatus["required"] = 0] = "required";
    eInstallationConfirmationStatus[eInstallationConfirmationStatus["confirmed"] = 1] = "confirmed";
    eInstallationConfirmationStatus[eInstallationConfirmationStatus["notRequired"] = 2] = "notRequired";
})(eInstallationConfirmationStatus || (exports.eInstallationConfirmationStatus = eInstallationConfirmationStatus = {}));
var eAlreadyExistInstallerInPath;
(function (eAlreadyExistInstallerInPath) {
    eAlreadyExistInstallerInPath[eAlreadyExistInstallerInPath["combine"] = 0] = "combine";
    eAlreadyExistInstallerInPath[eAlreadyExistInstallerInPath["rename"] = 1] = "rename";
})(eAlreadyExistInstallerInPath || (exports.eAlreadyExistInstallerInPath = eAlreadyExistInstallerInPath = {}));
var eInstallUpdates;
(function (eInstallUpdates) {
    eInstallUpdates[eInstallUpdates["all"] = 0] = "all";
    eInstallUpdates[eInstallUpdates["selection"] = 1] = "selection";
})(eInstallUpdates || (exports.eInstallUpdates = eInstallUpdates = {}));
var eSoftwareInstallOptions;
(function (eSoftwareInstallOptions) {
    eSoftwareInstallOptions[eSoftwareInstallOptions["licensesOnly"] = 0] = "licensesOnly";
    eSoftwareInstallOptions[eSoftwareInstallOptions["install"] = 1] = "install";
    eSoftwareInstallOptions[eSoftwareInstallOptions["createInstaller"] = 2] = "createInstaller";
    eSoftwareInstallOptions[eSoftwareInstallOptions["installRemotely"] = 3] = "installRemotely";
    eSoftwareInstallOptions[eSoftwareInstallOptions["uninstall"] = 4] = "uninstall";
})(eSoftwareInstallOptions || (exports.eSoftwareInstallOptions = eSoftwareInstallOptions = {}));
