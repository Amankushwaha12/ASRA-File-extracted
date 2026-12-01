"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OfflineInstallErrorParser = void 0;
const types_1 = require("../../types");
const promiseFactory_1 = require("../../async/promiseFactory");
const utils_1 = require("../../utils");
const translation_1 = require("../../translation/translation");
const wavesData_1 = require("../../configuration/waves/wavesData");
class OfflineInstallErrorParser {
    async parse(error, _lastKnownStage) {
        let result = null;
        const exceptionStr = error.object?.exception_str ?? "";
        if (/[\\\/]Documents/.test(exceptionStr)) {
            const message = (0, utils_1.stringFormat)(translation_1.translation.INSTALLATION__OUTDATED_INSTALLER__ASSISTANCE_MESSAGE, `[${wavesData_1.wavesData.installErrorInstallerOutdated}|${translation_1.translation.INSTALLATION__OUTDATED_INSTALLER__ASSISTANCE_MESSAGE_LINK}]`);
            result = types_1.CentralError.clone(error, { message: message });
        }
        return (0, promiseFactory_1.resolve)(result);
    }
}
exports.OfflineInstallErrorParser = OfflineInstallErrorParser;
