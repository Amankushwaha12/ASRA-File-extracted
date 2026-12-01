"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShowStoppersErrorParser = void 0;
const types_1 = require("../../types");
const showstoppersValidator_1 = require("../../centralProcesses/validators/showstoppersValidator");
const lodash_1 = require("lodash");
const osService_1 = require("../../os/osService");
const translation_1 = require("../../translation/translation");
const logger_1 = require("../../log/logger");
const wavesData_1 = require("../../configuration/waves/wavesData");
class ShowStoppersErrorParser {
    async parse(error, _lastKnownStage) {
        try {
            let showStoppersValidator = new showstoppersValidator_1.ShowstoppersValidator();
            let validationResult = await showStoppersValidator.validate();
            let object = (0, lodash_1.cloneDeep)(error.object);
            let stack = error.stack;
            if (validationResult.issues.length > 0) {
                let openDAWs = validationResult.issues.slice(1)?.join(",") ?? "Error detecting open DAWs";
                if (!(0, lodash_1.isEmpty)(object)) {
                    object.openDAWs = openDAWs;
                    object.customisedUri = wavesData_1.wavesData.installErrorTroubleshootingOpenDAWs;
                }
                else {
                    stack = `${error?.stack || ""}${osService_1.osService.newLineSeparator}openDAWs:[${openDAWs}]`;
                }
                return types_1.CentralError.clone(error, {
                    message: translation_1.translation.INSTALLATION__INSTL_ERROR__OPEN_DAW__ASSISTANCE_MESSAGE,
                    object: object,
                    stack: stack
                });
            }
        }
        catch (e) {
            let showStoppersError = types_1.CentralError.parse(e);
            logger_1.logger.warn("InstlWrapper::digestError failed to get running show stoppers", showStoppersError.message, showStoppersError.stack);
        }
        return null;
    }
}
exports.ShowStoppersErrorParser = ShowStoppersErrorParser;
