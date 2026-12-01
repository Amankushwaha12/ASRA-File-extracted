"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddToMicrosoftCalendarBehaviour = void 0;
const addToCalendarUrlBehaviour_1 = require("./addToCalendarUrlBehaviour");
const common_1 = require("../common");
const calendar_link_1 = require("calendar-link");
class AddToMicrosoftCalendarBehaviour extends addToCalendarUrlBehaviour_1.AddToCalendarUrlBehaviour {
    fillUrl(data) {
        const event = {
            title: data.name,
            description: (0, common_1.formatHyperlinks)(data.description.replace(/\n/g, '<br>'), common_1.eCalendarLinkFormat.html),
            start: this.dateToISO8601String(data.startDate),
            allDay: true
        };
        return (0, calendar_link_1.office365)(event);
    }
}
exports.AddToMicrosoftCalendarBehaviour = AddToMicrosoftCalendarBehaviour;
