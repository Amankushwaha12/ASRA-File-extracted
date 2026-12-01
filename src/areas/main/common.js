"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isMainViewInactive = exports.handleNavigationParams = exports.getViewClassName = exports.getExternalLoginInfo = exports.getExternalLoginRequest = exports.getProductCodesFromUrl = exports.getDefaultViewFromUrl = exports.getNavigateKeyFromUrl = exports.getSectionsFromUrl = exports.setDefaultViewAfterLogin = exports.getDefaultViewKeyTypeAfterLogin = exports.eExternalLoginRequest = exports.SEARCH_TEXT_INVALID_CHARS_REGEX = exports.MAIN_VIEWS = void 0;
const translation_1 = require("../../services/translation/translation");
const types_1 = require("./types");
const types_2 = require("../products/types");
const types_3 = require("../licenses/types");
const osService_1 = require("../../services/os/osService");
const utils_1 = require("../../services/utils");
exports.MAIN_VIEWS = {
    [types_1.eMainViewType.subscription]: {
        get text() {
            return translation_1.translation.SUBSCRIPTION__TAB__NAME;
        },
        get description() {
            return translation_1.translation.SUBSCRIPTION__TAB__TOOLTIP;
        },
        get accessibility() {
            return { label: translation_1.translation.SUBSCRIPTION__TAB__ACCESSIBILITY };
        },
        visible: true,
        key: types_1.eMainViewType.subscription,
        default: true,
        inactiveInMode: types_1.eExternalRequestMode.nonSbs,
        tourID: "creativeAccess",
    },
    [types_1.eMainViewType.products]: {
        get text() {
            return translation_1.translation.PRODUCTS__PRODUCTS__ACTION;
        },
        get description() {
            return translation_1.translation.PRODUCTS__PRODUCTS__TOOLTIP;
        },
        visible: true,
        key: types_1.eMainViewType.products,
        defaultState: types_2.eProductsGroupType.myProducts,
        default: false,
        tourID: "installProducts",
        inactiveInMode: types_1.eExternalRequestMode.activate | types_1.eExternalRequestMode.subscription,
        inactiveWhenOutdated: true
    },
    [types_1.eMainViewType.licenses]: {
        get text() {
            return translation_1.translation.DEVICES__DEVICES_ACTION;
        },
        get description() {
            return translation_1.translation.DEVICES__DEVICES_TOOLTIP;
        },
        visible: true,
        key: types_1.eMainViewType.licenses,
        defaultState: types_3.eDeviceGroupTypes.cloud,
        default: false,
        tourID: "licenses",
        inactiveInMode: types_1.eExternalRequestMode.install | types_1.eExternalRequestMode.subscription,
    },
    [types_1.eMainViewType.offline]: {
        get text() {
            return translation_1.translation.PRODUCTS__OFFLINE_INSTALLER_ACTION;
        },
        get description() {
            return translation_1.translation.PRODUCTS__OFFLINE_INSTALLER_TOOLTIP;
        },
        visible: true,
        key: types_1.eMainViewType.offline,
        default: false,
        tourID: "offlineInstaller"
    },
    [types_1.eMainViewType.illugen]: {
        get text() {
            return translation_1.translation.ILLUGEN__TAB__NAME;
        },
        get description() {
            return translation_1.translation.ILLUGEN__TAB__TOOLTIP;
        },
        get accessibility() {
            return { label: translation_1.translation.ILLUGEN__TAB__ACCESSIBILITY };
        },
        visible: true,
        key: types_1.eMainViewType.illugen,
        default: false,
        tourID: "illugen"
    },
    [types_1.eMainViewType.onlineMastering]: {
        get text() {
            return translation_1.translation.ONLINE_MASTERING__TAB__NAME;
        },
        get description() {
            return translation_1.translation.ONLINE_MASTERING__TAB__TOOLTIP;
        },
        get accessibility() {
            return { label: translation_1.translation.ONLINE_MASTERING__TAB__ACCESSIBILITY };
        },
        visible: true,
        key: types_1.eMainViewType.onlineMastering,
        default: false,
        tourID: "onlineMastering"
    },
    [types_1.eMainViewType.studioVerse]: {
        get text() {
            return translation_1.translation.STUDIOVERSE__TAB__NAME;
        },
        get description() {
            return translation_1.translation.STUDIOVERSE__TAB__TOOLTIP;
        },
        get accessibility() {
            return { label: translation_1.translation.STUDIOVERSE__TAB__ACCESSIBILITY };
        },
        visible: true,
        key: types_1.eMainViewType.studioVerse,
        default: false,
        tourID: "studioVerse"
    },
    [types_1.eMainViewType.whatsNew]: {
        get text() {
            return translation_1.translation.WHATS_NEW__TAB__NAME;
        },
        get description() {
            return translation_1.translation.WHATS_NEW__TAB__TOOLTIP;
        },
        get accessibility() {
            return { label: translation_1.translation.WHATS_NEW__TAB__ACCESSIBILITY };
        },
        visible: true,
        key: types_1.eMainViewType.whatsNew,
        default: false,
        tourID: "whatsNew"
    },
    [types_1.eMainViewType.settings]: {
        get text() {
            return translation_1.translation.SETTINGS__SETTINGS_ACTION;
        },
        get description() {
            return translation_1.translation.SETTINGS__SETTINGS_TOOLTIP;
        },
        visible: true,
        key: types_1.eMainViewType.settings,
        default: false,
        tourID: "settings"
    },
    [types_1.eMainViewType.support]: {
        get text() {
            return translation_1.translation.SUPPORT__SUPPORT__ACTION;
        },
        get description() {
            return translation_1.translation.SUPPORT__SUPPORT__TOOLTIP;
        },
        visible: true,
        key: types_1.eMainViewType.support,
        default: false,
        tourID: "support"
    },
    [types_1.eMainViewType.failover]: {
        text: "fail over",
        description: "fail over",
        visible: false,
        key: types_1.eMainViewType.failover,
        default: false,
        tourID: "failover"
    }
};
exports.SEARCH_TEXT_INVALID_CHARS_REGEX = /[^\p{Script=Latin}\p{M}\p{Nd} \-\/&+.\u2019'\u00B0\u00AE]+/u;
var eExternalLoginRequest;
(function (eExternalLoginRequest) {
    eExternalLoginRequest["none"] = "";
    eExternalLoginRequest["ifRequired"] = "loginIfRequired";
    eExternalLoginRequest["always"] = "alwaysLogin";
})(eExternalLoginRequest || (exports.eExternalLoginRequest = eExternalLoginRequest = {}));
function getDefaultViewKeyTypeAfterLogin() {
    for (let key in types_1.eMainViewType) {
        if (exports.MAIN_VIEWS[key].default) {
            return exports.MAIN_VIEWS[key];
        }
    }
    return exports.MAIN_VIEWS.products;
}
exports.getDefaultViewKeyTypeAfterLogin = getDefaultViewKeyTypeAfterLogin;
function setDefaultViewAfterLogin(viewKey) {
    for (let key of Object.keys(types_1.eMainViewType).filter(k => k in types_1.eMainViewType)) {
        exports.MAIN_VIEWS[key].default = key === viewKey;
    }
}
exports.setDefaultViewAfterLogin = setDefaultViewAfterLogin;
function getSectionsFromUrl(url) {
    return url.href.substring(url.protocol.length + 2).toLocaleLowerCase().split(/[/?]+/).filter(x => !!x);
}
exports.getSectionsFromUrl = getSectionsFromUrl;
function getNavigateKeyFromUrl(url) {
    let sections = getSectionsFromUrl(url);
    if (sections.length >= 2 && sections[0] === "navigate") {
        let lowerCaseViewName = sections[1]?.toLocaleLowerCase();
        if (lowerCaseViewName === types_1.SELECT_UPDATES_AVAILABLE) {
            return types_1.eMainViewType.products;
        }
        for (let k of Object.keys(exports.MAIN_VIEWS)) {
            if (k.toLocaleLowerCase() === lowerCaseViewName) {
                return k;
            }
        }
    }
    else if (sections.length >= 1 && sections[0] === "select") {
        return types_1.eMainViewType.products;
    }
    return null;
}
exports.getNavigateKeyFromUrl = getNavigateKeyFromUrl;
function getDefaultViewFromUrl(url) {
    let result = getDefaultViewKeyTypeAfterLogin();
    let navigateKey = getNavigateKeyFromUrl(url);
    if (navigateKey !== null) {
        result = exports.MAIN_VIEWS[navigateKey];
    }
    return result;
}
exports.getDefaultViewFromUrl = getDefaultViewFromUrl;
function getProductCodesFromUrl(url) {
    if (url.href.includes(`/${types_1.SELECT_UPDATES_AVAILABLE}`)) {
        return [types_1.SELECT_UPDATES_AVAILABLE];
    }
    let matches = /[?&]p=([^&]*)/.exec(url.search);
    if (matches) {
        let productCodes = matches[1];
        productCodes = decodeURIComponent(productCodes);
        productCodes = osService_1.osService.fromBase64(productCodes);
        return productCodes.split(',');
    }
    return [];
}
exports.getProductCodesFromUrl = getProductCodesFromUrl;
function getExternalLoginRequest(url) {
    for (let option of Object.values(eExternalLoginRequest)) {
        if (url.searchParams.get(option) !== null) {
            return option;
        }
    }
    return eExternalLoginRequest.none;
}
exports.getExternalLoginRequest = getExternalLoginRequest;
function getExternalLoginInfo(url) {
    let loginToken = url.searchParams.get("loginToken") ?? "";
    let userGuid = url.searchParams.get("userGuid") ?? "";
    let rememberMe = (0, utils_1.parseBoolean)(url.searchParams.get("rememberMe"), true);
    return {
        loginToken,
        userGuid,
        rememberMe
    };
}
exports.getExternalLoginInfo = getExternalLoginInfo;
function getViewClassName(view) {
    return `${view.key}View`;
}
exports.getViewClassName = getViewClassName;
function handleNavigationParams(action, destinationView, handler) {
    if (action.view === destinationView && action.params) {
        handler(action.params);
    }
}
exports.handleNavigationParams = handleNavigationParams;
function isMainViewInactive(view, externalRequestMode, outdatedVersion) {
    let inactiveInMode = view.inactiveInMode ?? types_1.eExternalRequestMode.none;
    return !!(inactiveInMode & externalRequestMode) || !!view.inactiveWhenOutdated && outdatedVersion;
}
exports.isMainViewInactive = isMainViewInactive;
