"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.withCustomisedUri = exports.LOCKING_PROCESS_NAME_PROP_NAME = exports.LOCKED_FILE_INFO_PROP_NAME = void 0;
const types_1 = require("../../types");
const lodash_1 = require("lodash");
exports.LOCKED_FILE_INFO_PROP_NAME = "locked_file_info";
exports.LOCKING_PROCESS_NAME_PROP_NAME = "locking_process_name";
function withCustomisedUri(centralError, customisedUri) {
    let errorObject = centralError?.object ? (0, lodash_1.cloneDeep)(centralError.object) : {};
    errorObject.customisedUri = customisedUri;
    return types_1.CentralError.clone(centralError, { object: errorObject });
}
exports.withCustomisedUri = withCustomisedUri;
