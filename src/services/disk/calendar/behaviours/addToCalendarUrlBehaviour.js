"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddToCalendarUrlBehaviour = void 0;
const openExternal_1 = require("../../externalProcess/openExternal");
const utils_1 = require("../../utils");
class AddToCalendarUrlBehaviour {
    async addToCalendar(data) {
        const url = this.fillUrl(data);
        await openExternal_1.openExternal.open(url);
    }
    dateToISO8601String(date) {
        return `${(0, utils_1.dateFormat)(date, "yyyy-mm-dd HH:MM:ss")} ${this.timezoneOffsetToUTCString(date)}`;
    }
    timezoneOffsetToUTCString(date) {
        const offset = date.getTimezoneOffset();
        const sign = offset >= 0 ? '+' : '-';
        const pad = (num) => (num < 10 ? '0' : '') + num;
        return `${sign}${pad(Math.floor(Math.abs(offset) / 60))}:${pad(Math.abs(offset) % 60)}`;
    }
}
exports.AddToCalendarUrlBehaviour = AddToCalendarUrlBehaviour;
