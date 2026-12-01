"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calendarService = void 0;
class CalendarService {
    init(behaviours) {
        this.behaviours = behaviours;
    }
    addToCalendar(data) {
        this.behaviours.get(data.app)?.addToCalendar(data);
    }
}
exports.calendarService = new CalendarService();
