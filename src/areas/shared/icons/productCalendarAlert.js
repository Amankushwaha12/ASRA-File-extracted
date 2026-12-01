"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const React = __importStar(require("react"));
const react_1 = require("react");
const translation_1 = require("../../../services/translation/translation");
const utils_1 = require("../../../services/utils");
const dropDownMenu_1 = require("../controls/dropDownMenu");
const types_1 = require("../../../services/calendar/types");
const calendarService_1 = require("../../../services/calendar/calendarService");
const themeContext_1 = require("../../contexts/themeContext");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const ProductCalendarAlert = (props) => {
    let startDate = props.license.renewDate ?? props.license.expiration;
    startDate.setHours(0, 0, 0, 0);
    let theme = React.useContext(themeContext_1.ThemeContext);
    const [{ hover, focus }, setToggleIconState] = (0, react_1.useState)({ hover: false, focus: false });
    const onHover = (newValue) => setToggleIconState({ hover: newValue, focus });
    const onFocus = (newValue) => setToggleIconState({ hover, focus: newValue });
    const onBlur = () => onFocus(false);
    const toggleIcon = React.createElement("span", { className: `calendarAlert${hover || focus ? ' hover' : ''}`, onMouseLeave: () => onHover(false), onMouseEnter: () => onHover(true), onBlur: () => onBlur(), onFocus: () => onFocus(true), "aria-label": translation_1.translation.PRODUCTS__CALENDAR_ALERT_TOOLTIP },
        React.createElement("img", { draggable: false, src: `../res/images/controls/${theme}/calendar-alert${hover || focus ? '-hover' : ''}.svg`, alt: translation_1.translation.PRODUCTS__CALENDAR_ALERT_TOOLTIP, "aria-hidden": true }),
        translation_1.translation.PRODUCTS__CALENDAR_ALERT_CAPTION);
    let productDetails = props.license.product.name;
    let productLink = props.license.product.storePage && wavesData_1.wavesData.getProductStorePage(props.license.product, "calendar notice");
    if (props.license.licenseType.includes("Subscription")) {
        productDetails = `${productDetails}\n${props.license.serialNumber ? props.license.serialNumber + '\n' : ''}` +
            `[${productLink || wavesData_1.wavesData.calendarNoticeManageSubscriptions(props.license.product.name)}|${translation_1.translation.CALENDAR__EVENT_MANAGE_SUBSCRIPTIONS}]`;
    }
    else if (props.license.licenseType.includes("Demo")) {
        productDetails = `(${translation_1.translation.CALENDAR__EVENT_TRIAL}) ${productDetails}\n` +
            `[${productLink || wavesData_1.wavesData.calendarNoticeSubscribe(props.license.product.name)}|${translation_1.translation.CALENDAR__EVENT_SUBSCRIBE}]`;
    }
    const data = {
        name: translation_1.translation.CALENDAR__EVENT_NAME,
        description: (0, utils_1.stringFormat)(translation_1.translation.CALENDAR__EVENT_DESCRIPTION, productDetails),
        startDate: startDate,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        app: types_1.eCalendarApp.undefined
    };
    const items = [{
            imageUri: `misc/${theme}/apple-cal.svg`,
            caption: translation_1.translation.CALENDAR__MENUITEM_APPLE,
            iconType: dropDownMenu_1.eDropdownMenuItemIcon.image,
            onClick: () => calendarService_1.calendarService.addToCalendar({ ...data, app: types_1.eCalendarApp.apple })
        }, {
            imageUri: 'misc/google-cal.svg',
            caption: translation_1.translation.CALENDAR__MENUITEM_GOOGLE,
            iconType: dropDownMenu_1.eDropdownMenuItemIcon.image,
            onClick: () => calendarService_1.calendarService.addToCalendar({ ...data, app: types_1.eCalendarApp.google })
        }, {
            imageUri: 'misc/office-cal.svg',
            caption: translation_1.translation.CALENDAR__MENUITEM_MICROSOFT_365,
            iconType: dropDownMenu_1.eDropdownMenuItemIcon.image,
            onClick: () => calendarService_1.calendarService.addToCalendar({ ...data, app: types_1.eCalendarApp.microsoft365 })
        }, {
            imageUri: 'misc/yahoo-cal.svg',
            caption: translation_1.translation.CALENDAR__MENUITEM_YAHOO,
            iconType: dropDownMenu_1.eDropdownMenuItemIcon.image,
            onClick: () => calendarService_1.calendarService.addToCalendar({ ...data, app: types_1.eCalendarApp.yahoo })
        }, {
            imageUri: `misc/${theme}/ical-file.svg`,
            caption: translation_1.translation.CALENDAR__MENUITEM_ICAL_FILE,
            iconType: dropDownMenu_1.eDropdownMenuItemIcon.image,
            onClick: () => calendarService_1.calendarService.addToCalendar({ ...data, app: types_1.eCalendarApp.iCalFile })
        }];
    return React.createElement(dropDownMenu_1.DropDownMenu, { caption: toggleIcon, items: items, emphasizeTrigger: true, className: "calendarDropDown", alignMenu: dropDownMenu_1.eDropdownMenuAlign.near, scrollableContainer: true });
};
exports.default = ProductCalendarAlert;
