"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SamplesDownloadErrorParser = void 0;
const types_1 = require("../../types");
const instlActionFactory_1 = require("../behaviours/shell/actions/instlActionFactory");
const utils_1 = require("../../utils");
const translation_1 = require("../../translation/translation");
const wavesData_1 = require("../../configuration/waves/wavesData");
const promiseFactory_1 = require("../../async/promiseFactory");
const common_1 = require("./common");
class SamplesDownloadErrorParser {
    async parse(error, _lastKnownStage, instlActionPhase) {
        let result = null;
        if (instlActionPhase === instlActionFactory_1.eInstlActionPhase.installSamples) {
            const title = translation_1.translation.PROGRESS__SAMPLE_INSTALLATION_FAILED_TITLE;
            const message = (0, utils_1.stringFormat)(translation_1.translation.INSTALLATION__INSTL_ERROR__SAMPLES_FAILED__ASSISTANCE_MESSAGE, `[${wavesData_1.wavesData.installErrorSamplesFailed}|${translation_1.translation.INSTALLATION__INSTL_ERROR__SAMPLES_FAILED__ASSISTANCE_MESSAGE_LINK}]`);
            result = (0, common_1.withCustomisedUri)(types_1.CentralError.clone(error, { message, object: { ...error.object, title } }), wavesData_1.wavesData.installErrorSamplesFailed);
        }
        return (0, promiseFactory_1.resolve)(result);
    }
}
exports.SamplesDownloadErrorParser = SamplesDownloadErrorParser;
