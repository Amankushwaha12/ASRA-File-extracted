"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MajorStageParser = void 0;
const types_1 = require("../../types");
const promiseFactory_1 = require("../../async/promiseFactory");
const instlProgressPatternMap_1 = require("../behaviours/shell/progress/instlProgressPatternMap");
const common_1 = require("./common");
const MAJOR_STAGE_PROP_NAME = "major_stage";
class MajorStageParser {
    parse(error, lastKnownStage) {
        let result = null;
        let stage = error.object?.[MAJOR_STAGE_PROP_NAME]?.toString().toLocaleLowerCase() || "";
        let stageMatch = instlProgressPatternMap_1.INSTL_PROGRESS_PATTERN_MAP.find(p => p.majorStepPattern.test(stage)) || lastKnownStage;
        let assistanceMessage = stageMatch?.assistanceErrorMessage || "";
        if (assistanceMessage) {
            result = types_1.CentralError.clone(error, { message: assistanceMessage });
        }
        if (result && stageMatch?.customisedUri) {
            result = (0, common_1.withCustomisedUri)(result, stageMatch.customisedUri);
        }
        return (0, promiseFactory_1.resolve)(result);
    }
}
exports.MajorStageParser = MajorStageParser;
