"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseFirstArgAsDate = exports.joinLogArgs = exports.LOGGER_DUMMY_MIN_LEVEL_CHANGED_HANDLER = exports.LOGGER_EVENT_DUMMY_HANDLER = exports.LOGGER_MIN_LEVEL_CHANGED_HANDLER = exports.LOGGER_EVENT_HANDLER = void 0;
const lodash_1 = require("lodash");
const utils_1 = require("../../utils");
exports.LOGGER_EVENT_HANDLER = "LOGGER_EVENT_HANDLER";
exports.LOGGER_MIN_LEVEL_CHANGED_HANDLER = "LOGGER_MIN_LEVEL_CHANGED_HANDLER";
exports.LOGGER_EVENT_DUMMY_HANDLER = "LOGGER_EVENT_DUMMY_HANDLER";
exports.LOGGER_DUMMY_MIN_LEVEL_CHANGED_HANDLER = "LOGGER_DUMMY_MIN_LEVEL_CHANGED_HANDLER";
const JOIN_LOG_ARGS_DELIMITER = "\t";
function joinLogArgs(args) {
    return args.map(element => {
        if ((0, lodash_1.isNil)(element)) {
            return "[Undefined]";
        }
        if (element.hasOwnProperty("toString")) {
            return element.toString();
        }
        else if (typeof element === "object") {
            return JSON.stringify(element);
        }
        else {
            return element;
        }
    }).join(JOIN_LOG_ARGS_DELIMITER);
}
exports.joinLogArgs = joinLogArgs;
function parseFirstArgAsDate(args, format) {
    if (args.length > 0) {
        let date;
        if (args[0].constructor?.name === "Date") {
            date = args[0];
        }
        else {
            let p = Date.parse(args[0]);
            date = isNaN(p) ? null : new Date(p);
        }
        if (date) {
            args[0] = (0, utils_1.dateFormat)(args[0], format);
        }
    }
    return args;
}
exports.parseFirstArgAsDate = parseFirstArgAsDate;
