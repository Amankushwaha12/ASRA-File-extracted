"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserActionErrorParser = void 0;
const translation_1 = require("../../translation/translation");
const types_1 = require("../../types");
const promiseFactory_1 = require("../../async/promiseFactory");
const common_1 = require("./common");
const wavesData_1 = require("../../configuration/waves/wavesData");
const common_2 = require("../../externalProcess/common");
class UserActionErrorParser {
    parse(error, _IInstlStagePattern) {
        let result = null;
        if (error.message === common_2.USER_DID_NOT_GRANT_PERMISSIONS_ERROR) {
            result = (0, common_1.withCustomisedUri)(types_1.CentralError.clone(error, { message: translation_1.translation.INSTALLATION__PERMISSION_ISSUE__ASSISTANCE_MESSAGE }), wavesData_1.wavesData.installErrorTroubleshootingUserPermissions);
        }
        else if (error.message === translation_1.translation.PROGRESS__ABORTED_BY_THE_USER_TITLE) {
            result = types_1.CentralError.clone(error, { message: error.message });
        }
        return (0, promiseFactory_1.resolve)(result);
    }
}
exports.UserActionErrorParser = UserActionErrorParser;
