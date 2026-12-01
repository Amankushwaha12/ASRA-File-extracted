"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bytesToString = exports.globPatternFixer = exports.compareDates = exports.getMinDateWithNullSupport = exports.levenshteinDistance = exports.nonAdjacentStringSearch = exports.generateNonAdjacentRegex = exports.parseBoolean = exports.trueOrUndefined = exports.timeStampToDate = exports.getTimeStamp = exports.canRunHelperTool = exports.getElapsedTime = exports.dateFormat = exports.commandLineParser = exports.minDate = exports.deepOmit = exports.trimTrailingZeros = exports.stringFormat = exports.arrayJoiner = exports.sleep = exports.globPatternsToString = exports.extendedTimeSpanToString = exports.timeSpanToString = exports.unhandledRejectionLogger = exports.unhandledErrorLogger = exports.getDatePartOnly = exports.enumValueToString = exports.pascalCaseToReadableString = exports.lowercaseFirstLetter = exports.capitalizeFirstLetter = exports.limitStringLines = exports.stringToLinesWithoutBlank = exports.stringToLines = exports.stringToIntegers = exports.isDate = exports.getOnlyAlphanumeric = exports.globalize = exports.isDev = exports.tryParse = exports.flattenObjectDeep = exports.diff = exports.mergeAll = exports.merge = void 0;
const deepmerge_1 = __importDefault(require("deepmerge"));
const lodash_1 = require("lodash");
const logger_1 = require("./log/logger");
const osService_1 = require("./os/osService");
const types_1 = require("./types");
const common_1 = require("./version/common");
const STRIP_TRAILING_VERSION_ZERO = /(\.0+){1,3}$/;
function merge(baseObj, other) {
    if (!other) {
        return baseObj;
    }
    return (0, deepmerge_1.default)(baseObj, other);
}
exports.merge = merge;
function mergeAll(...objects) {
    if (objects.length === 1) {
        return objects[0];
    }
    return (0, lodash_1.merge)(objects[0], ...objects.slice(1));
}
exports.mergeAll = mergeAll;
function diff(source, target) {
    let result = {};
    for (let key in source) {
        if (!target.hasOwnProperty(key)) {
            continue;
        }
        let currentPropValue = source[key];
        if (Array.isArray(currentPropValue) || (currentPropValue === Object(currentPropValue))) {
            let innerDif = diff(currentPropValue, target[key]);
            if (innerDif) {
                result[key] = innerDif;
            }
        }
        else {
            if (currentPropValue !== target[key]) {
                result[key] = target[key];
            }
        }
    }
    for (let key in target) {
        if (source.hasOwnProperty(key)) {
            continue;
        }
        result[key] = target[key];
    }
    if (!Object.keys(result).length) {
        result = null;
    }
    return result;
}
exports.diff = diff;
function flattenObjectDeep(obj) {
    let result = new Map();
    let paths = [""];
    let objectsList = [obj];
    try {
        while (objectsList.length > 0) {
            let current = objectsList.pop();
            let currentPath = paths.pop() ?? "";
            if (Array.isArray(current)) {
                for (let index in current) {
                    objectsList.push(current[index]);
                    paths.push(currentPath ? `${currentPath}[${index}]` : `[${index}]`);
                }
            }
            else if (typeof current === "object" && !(current instanceof Date)) {
                for (let key of Object.keys(current)) {
                    paths.push(currentPath ? `${currentPath}.${key}` : key);
                    objectsList.push(current[key]);
                }
            }
            else {
                result.set(currentPath, current);
            }
        }
    }
    catch (e) {
        logger_1.logger.warn("utils::flattenObjectDeep failed", types_1.CentralError.parse(e).message);
    }
    return result;
}
exports.flattenObjectDeep = flattenObjectDeep;
function tryParse(objectAsString) {
    let result;
    try {
        result = JSON.parse(objectAsString || "");
    }
    catch (err) {
        logger_1.logger.error("Utils::tryParse failed parsing", objectAsString);
    }
    return result;
}
exports.tryParse = tryParse;
function isDev() {
    return process.env.NODE_ENV === "development";
}
exports.isDev = isDev;
function globalize(obj, key = undefined) {
    if (isDev()) {
        key = key || lowercaseFirstLetter(obj.constructor.name);
        key = key[0].startsWith("$") ? key : `$${key}`;
        (typeof window !== "undefined" ? window : global)[key] = obj;
    }
}
exports.globalize = globalize;
function getOnlyAlphanumeric(input) {
    return input.replace(/[^a-zA-Z0-9]/g, "");
}
exports.getOnlyAlphanumeric = getOnlyAlphanumeric;
function isDate(dateAsString) {
    return !(0, lodash_1.isNaN)(Date.parse(dateAsString));
}
exports.isDate = isDate;
function stringToIntegers(str) {
    return str?.toString().split(",").map(literal => (0, lodash_1.parseInt)(literal)).filter(n => !(0, lodash_1.isNaN)(n)) ?? [];
}
exports.stringToIntegers = stringToIntegers;
function stringToLines(str) {
    return (str || "").split(osService_1.osService.newLineSeparator);
}
exports.stringToLines = stringToLines;
function stringToLinesWithoutBlank(str) {
    return stringToLines(str).filter(line => line);
}
exports.stringToLinesWithoutBlank = stringToLinesWithoutBlank;
function limitStringLines(str, maxLines) {
    return stringToLines(str).slice(0, maxLines).join(osService_1.osService.newLineSeparator);
}
exports.limitStringLines = limitStringLines;
function capitalizeFirstLetter(str) {
    return (str && str.length > 1) ? `${str.charAt(0).toLocaleUpperCase()}${str.slice(1)}` : str;
}
exports.capitalizeFirstLetter = capitalizeFirstLetter;
function lowercaseFirstLetter(str) {
    return (str && str.length > 1) ? `${str.charAt(0).toLocaleLowerCase()}${str.slice(1)}` : str;
}
exports.lowercaseFirstLetter = lowercaseFirstLetter;
function pascalCaseToReadableString(str) {
    return capitalizeFirstLetter(str.replace(/([a-z])([A-Z])/g, "$1 $2"));
}
exports.pascalCaseToReadableString = pascalCaseToReadableString;
function enumValueToString(type, key) {
    return pascalCaseToReadableString(type[key]);
}
exports.enumValueToString = enumValueToString;
function getDatePartOnly(date) {
    date.setHours(0, 0, 0, 0);
    return date;
}
exports.getDatePartOnly = getDatePartOnly;
function unhandledErrorLogger(processFriendlyName) {
    return (error) => {
        let parsedError = types_1.CentralError.parse(error);
        if (parsedError.message.startsWith("React is running in production mode, but dead code elimination has not been applied")) {
            return;
        }
        logger_1.logger.error(processFriendlyName, "Unhandled error", parsedError);
    };
}
exports.unhandledErrorLogger = unhandledErrorLogger;
function unhandledRejectionLogger(processFriendlyName) {
    return (reason, _promise) => {
        let parsedError = types_1.CentralError.parse(reason);
        logger_1.logger.error(processFriendlyName, "Unhandled rejection", parsedError);
    };
}
exports.unhandledRejectionLogger = unhandledRejectionLogger;
function timeSpanToString(number) {
    if (number < 0) {
        logger_1.logger.warn("utils::timeSpanToString negative timespan detected, it'll be treated as 0", number);
        number = 0;
    }
    let elapsedSeconds = (number * .001);
    let hours = Math.floor(elapsedSeconds / 3600).toFixed().padStart(2, "0");
    let minutes = Math.floor((elapsedSeconds / 60) % 60).toFixed().padStart(2, "0");
    let seconds = Math.floor(elapsedSeconds % 60).toFixed().padStart(2, "0");
    return `${hours}:${minutes}:${seconds}`;
}
exports.timeSpanToString = timeSpanToString;
function extendedTimeSpanToString(elapsedSeconds) {
    const monthDuration = 365 / 12;
    let years = Math.floor(elapsedSeconds / (3600 * 24 * 365));
    let months = Math.floor((elapsedSeconds / (3600 * 24 * monthDuration)) % 12);
    let days = Math.floor((elapsedSeconds / (3600 * 24)) % 30);
    let hours = Math.floor((elapsedSeconds / 3600) % 24).toFixed().padStart(2, "0");
    let minutes = Math.floor((elapsedSeconds / 60) % 60).toFixed().padStart(2, "0");
    let seconds = Math.floor(elapsedSeconds % 60).toFixed().padStart(2, "0");
    let result = [years ? `${years} years` : '', months ? `${months} months` : '', days ? `${days} days` : '']
        .filter(token => token !== '')
        .join(", ");
    result = `${(result) ? `${result} and ` : ''}${hours}:${minutes}:${seconds}`;
    return result;
}
exports.extendedTimeSpanToString = extendedTimeSpanToString;
function globPatternsToString(patterns) {
    return patterns.length === 1 ? patterns[0] : `{${patterns.join(",")}}`;
}
exports.globPatternsToString = globPatternsToString;
function sleep(sleepMS) {
    return new Promise(resolve => setTimeout(resolve, sleepMS));
}
exports.sleep = sleep;
function arrayJoiner(sourceArrays) {
    return sourceArrays.reduce((acc, current) => {
        if (current?.length > 0) {
            acc.push(...current);
        }
        return acc;
    }, []);
}
exports.arrayJoiner = arrayJoiner;
function stringFormat(pattern, ...args) {
    return [...args].reduce((p, arg) => p.replace(/%s/, arg), pattern);
}
exports.stringFormat = stringFormat;
function trimTrailingZeros(pattern) {
    return pattern?.replace(STRIP_TRAILING_VERSION_ZERO, "") || pattern;
}
exports.trimTrailingZeros = trimTrailingZeros;
function deepOmit(obj, keys) {
    return JSON.parse(JSON.stringify(obj, ((key, value) => keys.includes(key) ? undefined : value)));
}
exports.deepOmit = deepOmit;
function minDate() {
    return new Date(0);
}
exports.minDate = minDate;
function commandLineParser(command) {
    let result = [];
    let literal = "";
    let literalClosers = [];
    for (let c of command) {
        if (/['"`]/.test(c)) {
            if (literalClosers.length > 0 && literalClosers[literalClosers.length - 1] === c) {
                literalClosers.pop();
                result.push(literalClosers.length > 0 ? `${c}${literal}${c}` : literal);
                literal = "";
            }
            else {
                literalClosers.push(c);
            }
        }
        else if (literalClosers.length === 0 && /\s/.test(c)) {
            result.push(literal);
            literal = "";
        }
        else {
            literal += c;
        }
    }
    if (literal.length > 0) {
        result.push(literal);
    }
    if (literalClosers.length > 0) {
        throw new Error("Command line could not parsed");
    }
    return result.filter(r => r);
}
exports.commandLineParser = commandLineParser;
const REGIONAL__DAYS__SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const REGIONAL__DAYS__LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const REGIONAL__MONTHS__SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const REGIONAL__MONTHS__LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function dateFormat(date, format) {
    let token = /d{1,4}|m{1,4}|yy(?:yy)?|([HhMsTt])\1?|[LloSZ]|"[^"]*"|'[^']*'/g;
    date = !!date ? new Date(date) : new Date();
    if ((0, lodash_1.isNaN)(date)) {
        throw new Error(`Utils::dateFormat invalid date [${date?.toString()}]`);
    }
    let pad = (n, l = 2) => n.toString().padStart(l, "0");
    let d = date.getDate(), D = date.getDay(), mIndex = date.getMonth(), m = mIndex + 1, y = date.getFullYear(), H = date.getHours(), M = date.getMinutes(), s = date.getSeconds(), L = date.getMilliseconds();
    let flags = {
        d: d.toString(),
        dd: pad(d),
        ddd: REGIONAL__DAYS__SHORT[D],
        dddd: REGIONAL__DAYS__LONG[D],
        m: m,
        mm: pad(m),
        mmm: REGIONAL__MONTHS__SHORT[mIndex],
        mmmm: REGIONAL__MONTHS__LONG[mIndex],
        yy: y.toString().slice(2),
        yyyy: y,
        h: H % 12 || 12,
        hh: pad(H % 12 || 12),
        H: H,
        HH: pad(H),
        M: M,
        MM: pad(M),
        s: s,
        ss: pad(s),
        l: pad(L, 3),
        L: pad(L > 99 ? Math.round(L / 10) : L),
        t: H < 12 ? "a" : "p",
        tt: H < 12 ? "am" : "pm",
        T: H < 12 ? "A" : "P",
        TT: H < 12 ? "AM" : "PM"
    };
    return format.replace(token, (f) => f in flags ? flags[f].toString() : f.slice(1, f.length - 1));
}
exports.dateFormat = dateFormat;
function getElapsedTime(startDate) {
    return (new Date()).valueOf() - startDate.valueOf();
}
exports.getElapsedTime = getElapsedTime;
function canRunHelperTool() {
    return ((0, common_1.compareVersions)(osService_1.osService.osVersion, (0, common_1.extractVersionFromString)(types_1.MAC_OS_VERSION_THAT_DONT_USE_SUDO)) >= 0);
}
exports.canRunHelperTool = canRunHelperTool;
function getTimeStamp() {
    return Math.floor((new Date()).valueOf() / 1000);
}
exports.getTimeStamp = getTimeStamp;
function timeStampToDate(timestamp) {
    return new Date(timestamp * 1000);
}
exports.timeStampToDate = timeStampToDate;
function trueOrUndefined(value) {
    return value === undefined || value;
}
exports.trueOrUndefined = trueOrUndefined;
function parseBoolean(value, nullOrUndefinedValue) {
    if (value === undefined || value === null) {
        return nullOrUndefinedValue;
    }
    else if (value?.constructor?.name === "String") {
        return value?.toLocaleLowerCase() !== "false";
    }
    else {
        return !!value;
    }
}
exports.parseBoolean = parseBoolean;
function generateNonAdjacentRegex(pattern) {
    let resultPattern = "";
    if (pattern.length > 100) {
        logger_1.logger.warn("utils::generateNonAdjacentRegex pattern is too long");
        resultPattern = pattern;
    }
    else {
        pattern = (pattern || "").replaceAll(/\s+/g, " ");
        for (let i = 0; i < pattern?.length || 0; ++i) {
            let c = pattern[i];
            let prefix = "";
            if (!/[a-zA-Z\u00C0-\u00ff0-9-_&°\/]/i.test(c)) {
                prefix = "\\";
            }
            resultPattern += `${prefix}${c}.*`;
        }
    }
    return new RegExp(resultPattern, "i");
}
exports.generateNonAdjacentRegex = generateNonAdjacentRegex;
function nonAdjacentStringSearch(pattern, str) {
    return generateNonAdjacentRegex(pattern).test(str);
}
exports.nonAdjacentStringSearch = nonAdjacentStringSearch;
function levenshteinDistance(s, t, limit) {
    let v0 = [...Array(t.length + 1).keys()];
    let v1 = Array(s.length + 1).fill(0);
    for (let i = 0; i < s.length; ++i) {
        v1[0] = i + 1;
        for (let j = 0; j < t.length; ++j) {
            let deletes = v0[j + 1] + 1;
            let insertions = v1[j] + 1;
            let substitutions = s[i] === t[j] ? v0[j] : v0[j] + 1;
            v1[j + 1] = Math.min(deletes, insertions, substitutions);
        }
        let temp = v1;
        v1 = v0;
        v0 = temp;
        if (limit && v0[i] > limit) {
            return -1;
        }
    }
    if (!!limit && limit < v0[t.length]) {
        return -1;
    }
    return v0[t.length];
}
exports.levenshteinDistance = levenshteinDistance;
function getMinDateWithNullSupport(date1, date2) {
    if (!date1 || !date2) {
        return date1 || date2;
    }
    return date1 < date2 ? date1 : date2;
}
exports.getMinDateWithNullSupport = getMinDateWithNullSupport;
function compareDates(date1, date2, noDateTs = 0) {
    return (date2?.getTime() || noDateTs) - (date1?.getTime() || noDateTs);
}
exports.compareDates = compareDates;
function globPatternFixer(pattern) {
    return pattern.replaceAll("\\", "/");
}
exports.globPatternFixer = globPatternFixer;
function bytesToString(value) {
    const magnitudes = ["B", "KB", "MB", "GB", "TB", "PB", "ZB", "YB"];
    let magnitude = 0;
    if (value === 0) {
        return "0";
    }
    while (value >= 1024 && magnitude < magnitudes.length) {
        value /= 1024;
        magnitude++;
    }
    return `${trimTrailingZeros(value.toFixed(2))}${magnitudes[magnitude]}`;
}
exports.bytesToString = bytesToString;
