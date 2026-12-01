"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PipeErrorParser = void 0;
const types_1 = require("../../types");
const translation_1 = require("../../translation/translation");
const common_1 = require("./common");
const wavesData_1 = require("../../configuration/waves/wavesData");
class PipeErrorParser {
    constructor(...parsers) {
        this.internalParsers = parsers;
    }
    async parse(error, lastKnownStage, instlActionPhase) {
        let parsedResult = null;
        for (let parser of this.internalParsers) {
            parsedResult = await parser.parse(error, lastKnownStage, instlActionPhase);
            if (!!parsedResult) {
                return parsedResult;
            }
        }
        return (0, common_1.withCustomisedUri)(types_1.CentralError.clone(error, {
            message: translation_1.translation.INSTALLATION__AN_UNRECOGNIZED_ERROR__ASSISTANCE_MESSAGE
        }), wavesData_1.wavesData.installErrorTroubleshootingPleaseRestart);
    }
}
exports.PipeErrorParser = PipeErrorParser;
