"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTextFromReactNodes = exports.getCheckUpdateStatusFromCheckUpdateResult = exports.getProgressReporterFromCheckUpdateStatus = void 0;
const react_1 = __importDefault(require("react"));
const types_1 = require("./types");
const splash_1 = require("../../services/splash/splash");
const autoupdate_1 = require("../../services/autoupdate/autoupdate");
function getProgressReporterFromCheckUpdateStatus(checkUpdateStatus) {
    let result;
    switch (checkUpdateStatus) {
        case types_1.eSplashCheckForUpdateStatus.noUpdate:
        case types_1.eSplashCheckForUpdateStatus.failed:
        case types_1.eSplashCheckForUpdateStatus.optionalUpdate:
            result = splash_1.splashService;
            break;
        case types_1.eSplashCheckForUpdateStatus.hasUpdate:
            result = autoupdate_1.autoUpdate;
            break;
        case types_1.eSplashCheckForUpdateStatus.checking:
        default:
            result = null;
            break;
    }
    return result;
}
exports.getProgressReporterFromCheckUpdateStatus = getProgressReporterFromCheckUpdateStatus;
function getCheckUpdateStatusFromCheckUpdateResult(checkUpdateResult) {
    if (!checkUpdateResult) {
        return types_1.eSplashCheckForUpdateStatus.checking;
    }
    else if (!checkUpdateResult.success) {
        return types_1.eSplashCheckForUpdateStatus.failed;
    }
    else if (checkUpdateResult.updateAvailable && !checkUpdateResult.installOnExit) {
        return checkUpdateResult.isMandatory ? types_1.eSplashCheckForUpdateStatus.hasUpdate : types_1.eSplashCheckForUpdateStatus.optionalUpdate;
    }
    else {
        return types_1.eSplashCheckForUpdateStatus.noUpdate;
    }
}
exports.getCheckUpdateStatusFromCheckUpdateResult = getCheckUpdateStatusFromCheckUpdateResult;
function getTextFromReactNodes(nodes) {
    if (!nodes) {
        return '';
    }
    if (typeof nodes === 'string') {
        return nodes;
    }
    if (Array.isArray(nodes)) {
        return nodes.map((node) => getTextFromReactNodes(node)).join(' ');
    }
    if (react_1.default.isValidElement(nodes)) {
        const { children } = nodes.props;
        return getTextFromReactNodes(children);
    }
    return '';
}
exports.getTextFromReactNodes = getTextFromReactNodes;
