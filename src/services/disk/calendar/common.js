"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eCalendarLinkFormat = exports.formatHyperlinks = exports.formatIcsDateAndTime = void 0;
const utils_1 = require("../utils");
function getUTCDate(date) {
    return new Date(date.getTime() + date.getTimezoneOffset() * 60000);
}
function formatIcsDateAndTime(date, isUtc) {
    date = isUtc ? getUTCDate(date) : date;
    return `${(0, utils_1.dateFormat)(date, 'yyyymmdd')}T${(0, utils_1.dateFormat)(date, 'HHMMss')}${isUtc ? 'Z' : ''}`;
}
exports.formatIcsDateAndTime = formatIcsDateAndTime;
function formatHyperlinks(template, format) {
    const htmlReplacer = (url, text) => `<a href="${url}">${text}</a>`;
    const textReplacer = (url) => url;
    return template.replace(/\[(.*?)\|(.*?)\]/, (format === eCalendarLinkFormat.html)
        ? (match, url, text) => htmlReplacer(url, text)
        : (match, url) => textReplacer(url));
}
exports.formatHyperlinks = formatHyperlinks;
var eCalendarLinkFormat;
(function (eCalendarLinkFormat) {
    eCalendarLinkFormat["html"] = "html";
    eCalendarLinkFormat["url"] = "url";
})(eCalendarLinkFormat || (exports.eCalendarLinkFormat = eCalendarLinkFormat = {}));
