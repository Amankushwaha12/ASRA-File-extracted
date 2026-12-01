"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnzipErrorParser = void 0;
const types_1 = require("../../types");
const promiseFactory_1 = require("../../async/promiseFactory");
const utils_1 = require("../../utils");
const translation_1 = require("../../translation/translation");
const wavesData_1 = require("../../configuration/waves/wavesData");
class UnzipErrorParser {
    async parse(error, _lastKnownStage) {
        let result = null;
        const exceptionType = error.object?.exception_type ?? "";
        if (exceptionType === "BadZipFile") {
            const message = (0, utils_1.stringFormat)(translation_1.translation.INSTALLATION__INSTL_ERROR__SAMPLES_FAILED__ASSISTANCE_MESSAGE, `[${wavesData_1.wavesData.installErrorSamplesFailed}|${translation_1.translation.INSTALLATION__INSTL_ERROR__SAMPLES_FAILED__ASSISTANCE_MESSAGE_LINK}]`);
            result = types_1.CentralError.clone(error, { message: message });
        }
        return (0, promiseFactory_1.resolve)(result);
    }
}
exports.UnzipErrorParser = UnzipErrorParser;
