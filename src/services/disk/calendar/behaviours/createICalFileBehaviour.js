"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateICalFileBehaviour = void 0;
const utils_1 = require("../../utils");
const common_1 = require("../common");
const osService_1 = require("../../os/osService");
const cryptoService_1 = require("../../crypto/cryptoService");
const centralSettings_1 = require("../../configuration/central/centralSettings");
class CreateICalFileBehaviour {
    constructor() {
        this.basePath = osService_1.osService.documentsPath;
    }
    fillIcsFile(data) {
        const now = (0, common_1.formatIcsDateAndTime)(new Date(), true);
        const placeholders = [
            data.timeZone,
            data.timeZone,
            cryptoService_1.cryptoService.uuid(),
            now,
            `${data.timeZone}:${(0, utils_1.dateFormat)(data.startDate, centralSettings_1.centralSettings.iCalGoogleDateFormat)}`,
            data.name,
            (0, common_1.formatHyperlinks)(data.description.replace(/\n/g, '\\n'), common_1.eCalendarLinkFormat.url),
            (0, common_1.formatHyperlinks)(data.description.replace(/\n/g, '<br>'), common_1.eCalendarLinkFormat.html),
            now,
            now
        ];
        return (0, utils_1.stringFormat)(CreateICalFileBehaviour.ICS_TEMPLATE, ...placeholders);
    }
    addToCalendar(data) {
        const icsText = this.fillIcsFile(data);
        let filename = osService_1.osService.concatPath(this.basePath, 'Waves-renewal.ics');
        let autoInc = 1;
        while (osService_1.osService.existsSync(filename)) {
            filename = filename.replace(/( \([0-9]+\))?\.ics/, ` (${autoInc++}).ics`);
        }
        osService_1.osService.writeFileSync(filename, icsText);
        this.openIcsFile(filename);
    }
}
exports.CreateICalFileBehaviour = CreateICalFileBehaviour;
CreateICalFileBehaviour.ICS_TEMPLATE = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-// https://waves.com // Waves Central //EN
CALSCALE:GREGORIAN
METHOD:PUBLISH
BEGIN:VTIMEZONE
TZID:%s
X-LIC-LOCATION:%s
END:VTIMEZONE
BEGIN:VEVENT
UID:%s
DTSTAMP:%s
DTSTART;TZID=%s
SUMMARY:%s
DESCRIPTION:%s
X-ALT-DESC;FMTTYPE=text/html:
 <!DOCTYPE HTML PUBLIC ""-//W3C//DTD HTML 3.2//EN"">
 <HTML><BODY>
 %s
 </BODY></HTML>
SEQUENCE:0
STATUS:CONFIRMED
CREATED:%s
LAST-MODIFIED:%s
BEGIN:VALARM
TRIGGER:-PT24H
REPEAT:1
DURATION:PT24H
ACTION:DISPLAY
DESCRIPTION:Reminder
END:VALARM
END:VEVENT
END:VCALENDAR`;
