"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eSampleLibraryOptions = exports.eAdminLinkTimeoutUnit = exports.ADMIN_LINK_NO_TIMEOUT = void 0;
exports.ADMIN_LINK_NO_TIMEOUT = Math.pow(2, 40);
var eAdminLinkTimeoutUnit;
(function (eAdminLinkTimeoutUnit) {
    eAdminLinkTimeoutUnit[eAdminLinkTimeoutUnit["noTimeout"] = 0] = "noTimeout";
    eAdminLinkTimeoutUnit[eAdminLinkTimeoutUnit["minutes"] = 60000] = "minutes";
    eAdminLinkTimeoutUnit[eAdminLinkTimeoutUnit["hours"] = 3600000] = "hours";
})(eAdminLinkTimeoutUnit || (exports.eAdminLinkTimeoutUnit = eAdminLinkTimeoutUnit = {}));
var eSampleLibraryOptions;
(function (eSampleLibraryOptions) {
    eSampleLibraryOptions[eSampleLibraryOptions["none"] = 0] = "none";
    eSampleLibraryOptions[eSampleLibraryOptions["sd"] = 1] = "sd";
    eSampleLibraryOptions[eSampleLibraryOptions["hd"] = 2] = "hd";
    eSampleLibraryOptions[eSampleLibraryOptions["both"] = 3] = "both";
})(eSampleLibraryOptions || (exports.eSampleLibraryOptions = eSampleLibraryOptions = {}));
