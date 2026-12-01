"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddToYahooCalendarBehaviour = void 0;
const addToCalendarUrlBehaviour_1 = require("./addToCalendarUrlBehaviour");
const calendar_link_1 = require("calendar-link");
const common_1 = require("../common");
class AddToYahooCalendarBehaviour extends addToCalendarUrlBehaviour_1.AddToCalendarUrlBehaviour {
    fillUrl(data) {
        const event = {
            title: data.name,
            description: (0, common_1.formatHyperlinks)(data.description, common_1.eCalendarLinkFormat.url),
            start: this.dateToISO8601String(data.startDate),
            allDay: true
        };
        return (0, calendar_link_1.yahoo)(event);
    }
}
exports.AddToYahooCalendarBehaviour = AddToYahooCalendarBehaviour;
