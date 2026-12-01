"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UrlErrorParser = void 0;
const types_1 = require("../../types");
const translation_1 = require("../../translation/translation");
const promiseFactory_1 = require("../../async/promiseFactory");
class UrlErrorParser {
    async parse(error, _lastKnownStage) {
        let result = null;
        const exceptionType = error.object?.exception_type ?? "";
        if (exceptionType === "URLError") {
            result = types_1.CentralError.clone(error, { message: translation_1.translation.INSTALLATION__INSTL_ERROR__SYNC__ASSISTANCE_MESSAGE });
        }
        return (0, promiseFactory_1.resolve)(result);
    }
}
exports.UrlErrorParser = UrlErrorParser;
