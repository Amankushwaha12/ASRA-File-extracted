"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAC_OS_VERSION_THAT_DONT_USE_SUDO = exports.CentralError = void 0;
const lodash_1 = require("lodash");
const os_1 = require("os");
class CentralError {
    constructor(message, stack, object) {
        this.centralParsedError = true;
        this.message = message;
        this.stack = stack;
        this.object = object;
    }
    static parse(err) {
        if (!err) {
            return new CentralError("Unspecified error has occurred with no details", "");
        }
        else if (err.hasOwnProperty("centralParsedError")) {
            return err;
        }
        else if (err.hasOwnProperty("statusCode") && err.hasOwnProperty("description") && err.hasOwnProperty("name")) {
            return new CentralError(`Error type ${err.name} - code ${err.statusCode}`, err.stack || "");
        }
        else if (err.constructor.name === "Error" || (err.message && err.stack)) {
            return new CentralError(err.message, err.stack);
        }
        else if (err.constructor.name === "String") {
            return new CentralError(err, "");
        }
        else if (err.hasOwnProperty("Message") && err.hasOwnProperty("Type")) {
            return new CentralError((0, lodash_1.castArray)(err.Message).join(os_1.EOL) || err.Type, "");
        }
        else if (err.hasOwnProperty("Error")) {
            return new CentralError(err.Error.ErrorDescription || err.Error.ErrorCode, "");
        }
        else if (err.hasOwnProperty("major_stage")) {
            return new CentralError(err.major_stage, JSON.stringify(err), err);
        }
        else if ((0, lodash_1.isFunction)(err.toString)) {
            return new CentralError(err.toString(), "");
        }
        else {
            return new CentralError(JSON.stringify(err), "");
        }
    }
    static clone(original, overrideProps) {
        return new CentralError(overrideProps?.message ?? original.message, overrideProps?.stack ?? original.stack, overrideProps?.object ?? original.object);
    }
}
exports.CentralError = CentralError;
exports.MAC_OS_VERSION_THAT_DONT_USE_SUDO = "10.15.0";
