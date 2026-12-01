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
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Notifications = void 0;
const React = __importStar(require("react"));
const buttonWithHover_1 = require("../icons/buttonWithHover");
const translation_1 = require("../../../services/translation/translation");
const common_1 = require("../common");
const openExternal_1 = require("../../../services/externalProcess/openExternal");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const dropDownMenu_1 = require("./dropDownMenu");
const decorators_1 = require("../../../services/decorators/decorators");
const keyNames_1 = require("../keyNames");
const types_1 = require("../../../services/notifications/types");
const notificationService_1 = require("../../../services/notifications/notificationService");
const utils_1 = require("../../../services/utils");
const eventHandler_1 = require("../../../services/async/eventHandler");
const session_1 = require("../../../session/session");
const common_2 = require("../../../services/initialization/behaviours/common");
const no_letters_logo_1 = __importDefault(require("../icons/notifications/no-letters-logo"));
const email_1 = __importDefault(require("../icons/notifications/email"));
const warning_icon_1 = __importDefault(require("../icons/notifications/warning-icon"));
const gift_1 = __importDefault(require("../icons/notifications/gift"));
const classnames_1 = __importDefault(require("classnames"));
const imageIcon_1 = __importDefault(require("../icons/imageIcon"));
const loginButton_1 = __importDefault(require("./loginButton"));
const AUTO_SYNC_INTERVAL = 30 * 60 * 1000;
const POPUP_RIGHT_OFFSET = 10;
const ICON_WIDTH = "2.4rem";
const ICON_COLOR = "#fff";
const GIFT_STROKE_WIDTH = 1;
class Notifications extends React.Component {
    constructor(props) {
        const count = Notifications.sInstances.length > 0 ? Notifications.sInstances[0].state.count : 0;
        super(props);
        this.buttonRef = React.createRef();
        this.containerElementRef = React.createRef();
        this.id = Notifications.sId++;
        this.lblEmpty = "lblNotificationsEmpty";
        this.lblLogin = "lblNotificationsLogin";
        this.state = {
            isOpen: false,
            loading: false,
            items: [],
            count
        };
        this.menuSetIsOpen = new eventHandler_1.EventHandler();
    }
    async componentDidMount() {
        Notifications.sInstances.push(this);
        if (!Notifications.syncInterval) {
            Notifications.syncInterval = setInterval(Notifications.sync, AUTO_SYNC_INTERVAL);
            await Notifications.sync();
        }
        if (!Notifications.onSessionDataChangeId) {
            Notifications.onSessionDataChangeId = session_1.session.onSessionDataChange.subscribe(() => setTimeout(Notifications.sync, common_2.RENDER_DEBOUNCE_MS));
        }
    }
    componentWillUnmount() {
        let index = Notifications.sInstances.findIndex(other => other === this);
        if (index >= 0) {
            Notifications.sInstances.splice(index, 1);
        }
        if (Notifications.sInstances.length === 0) {
            clearInterval(Notifications.syncInterval);
            Notifications.onSessionDataChangeId && session_1.session.onSessionDataChange.unsubscribeByID(Notifications.onSessionDataChangeId);
            delete Notifications.syncInterval;
            delete Notifications.onSessionDataChangeId;
        }
    }
    render() {
        let popup = this.renderPopup();
        let accessibilityTitle = this.state.count > 0
            ? (0, utils_1.stringFormat)(translation_1.translation.NOTIFICATIONS__MAIN_BUTTON_UNREAD__TITLE, this.state.count.toString())
            : translation_1.translation.NOTIFICATIONS__MAIN_BUTTON__TITLE;
        return React.createElement("div", { className: "notifications", ref: this.containerElementRef },
            React.createElement(buttonWithHover_1.ButtonWithHover, { imageUri: "notifications.svg", hoverImageUri: "notifications-hover.svg", classes: "notificationsIcon", ref: this.buttonRef, accessibility: { label: accessibilityTitle, labelledBy: this.lblEmpty }, onClick: this.onOpenClick, focus: common_1.FOCUSABLE, tourID: "notificationsIcon" }, this.state.count > 0 && React.createElement("div", { className: "counter" }, this.state.count)),
            popup);
    }
    renderPopup() {
        if (!this.state.isOpen) {
            return null;
        }
        let content;
        let loggedIn = this.props.isLoggedIn;
        if (!loggedIn) {
            content = React.createElement("div", { className: "loginText", id: this.lblLogin },
                translation_1.translation.NOTIFICATIONS__LOG_IN_1,
                React.createElement(loginButton_1.default, { className: "nondescript", autofocus: true, accessibility: { label: translation_1.translation.WELCOME_AND_LOGIN__LOGIN_CAPTION, ariaDescribedBy: this.lblLogin } }),
                translation_1.translation.NOTIFICATIONS__LOG_IN_2);
        }
        else if (this.state.loading) {
            content = React.createElement("div", { className: "loading" },
                React.createElement(imageIcon_1.default, { imageUri: "misc/wait.svg", key: "loading" }));
        }
        else if (this.state.items.length > 0) {
            content = React.createElement("ul", null, this.renderItems());
        }
        else {
            content = React.createElement("div", { className: "empty", id: this.lblEmpty }, translation_1.translation.NOTIFICATIONS__NONE);
        }
        return React.createElement("div", { className: "notificationsArea", style: this.getPopupStyle() },
            loggedIn && React.createElement("div", { className: "heading" }, translation_1.translation.NOTIFICATIONS__LIST_HEADING),
            content);
    }
    renderItems() {
        return this.state.items.map(((item, index) => React.createElement("li", { key: `menuItem_${this.id}_${index}`, className: "notification" }, this.renderItem(item, index))));
    }
    renderItem(item, index) {
        const menuIcon = React.createElement("svg", { xmlns: "http://www.w3.org/2000/svg", width: "20px", height: "20px", fill: "none" },
            React.createElement("path", { fill: "#6B6258", d: "M4.75 8.5c-.825 0-1.5.675-1.5 1.5s.675 1.5 1.5 1.5 1.5-.675 1.5-1.5-.675-1.5-1.5-1.5Zm10.5 0c-.825 0-1.5.675-1.5 1.5s.675 1.5 1.5 1.5 1.5-.675 1.5-1.5-.675-1.5-1.5-1.5ZM10 8.5c-.825 0-1.5.675-1.5 1.5s.675 1.5 1.5 1.5 1.5-.675 1.5-1.5-.675-1.5-1.5-1.5Z" }));
        const markAsCaption = item.isRead ? translation_1.translation.NOTIFICATIONS__MARK_AS_UNREAD : translation_1.translation.NOTIFICATIONS__MARK_AS_READ;
        const loadingIcon = React.createElement(React.Fragment, null,
            React.createElement("span", { className: "invisible" }, markAsCaption),
            React.createElement(imageIcon_1.default, { imageUri: "misc/wait.svg", className: "wait", key: "loading" }));
        const menuItems = [
            {
                caption: item.inProcessAction === types_1.eNotificationAction.toggleRead ? loadingIcon : markAsCaption,
                onClick: () => this.setItemIsRead(item),
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.none
            },
            {
                caption: item.inProcessAction === types_1.eNotificationAction.clear ? loadingIcon : translation_1.translation.NOTIFICATIONS__CLEAR,
                onClick: () => this.clearItem(item),
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.none
            }
        ];
        const textClassNames = (0, classnames_1.default)("text", { "read": item.isRead });
        const textLabelID = `lblNotification${index}`;
        const tsLabelID = `lblNotificationTS${index}`;
        const ctaLabelID = `lblNotificationCta${index}`;
        return React.createElement(React.Fragment, null,
            React.createElement("button", { className: "main listItemButton", role: "menuitem", "aria-labelledby": `${textLabelID} ${tsLabelID} ${ctaLabelID}`, title: item.ctaText, onClick: () => this.onItemClick(item) },
                !item.isRead && React.createElement("span", { className: "unread" }),
                React.createElement("span", { className: "icon", style: this.getIconStyle(item) }, this.renderItemIcon(item)),
                React.createElement("label", { className: textClassNames, id: textLabelID }, item.text),
                React.createElement("label", { className: "datetime", id: tsLabelID }, item.displayDate),
                React.createElement("label", { className: "screenReaderOnly", id: ctaLabelID }, item.ctaText)),
            React.createElement("span", { className: "menu" },
                React.createElement(dropDownMenu_1.DropDownMenu, { caption: menuIcon, hideIcon: true, alignMenu: dropDownMenu_1.eDropdownMenuAlign.far, items: menuItems, onSetIsOpen: this.menuSetIsOpen, dontCloseOnClick: true, emphasizeTrigger: false, scrollableContainer: true, accessibility: { label: translation_1.translation.NOTIFICATIONS__MENU__TITLE } })));
    }
    getIconStyle(item) {
        return {
            backgroundColor: Notifications.iconColors.get(item.icon)
        };
    }
    renderItemIcon(item) {
        let getIconStyle = (icon) => {
            switch (icon) {
                case "error":
                    return { paddingLeft: "1px", paddingTop: "1px" };
                case "gift":
                    return { paddingLeft: "1px", paddingBottom: "5px" };
            }
            return {};
        };
        let iconProps = {
            width: ICON_WIDTH,
            color: ICON_COLOR,
            title: item.ctaText,
            style: getIconStyle(item.icon)
        };
        switch (item.icon) {
            case "waves":
                return React.createElement(no_letters_logo_1.default, { ...iconProps });
            case "envelope":
                return React.createElement(email_1.default, { ...iconProps });
            case "error":
                return React.createElement(warning_icon_1.default, { strokeColor: ICON_COLOR, ...iconProps });
            case "gift":
                return React.createElement(gift_1.default, { strokeWidth: GIFT_STROKE_WIDTH, ...iconProps });
        }
        return null;
    }
    getNumUnreadItems(items) {
        return items.filter(item => !item.isRead).length;
    }
    async onOpenClick() {
        let shouldOpen = !this.state.isOpen;
        this.setState({ ...this.state, loading: shouldOpen, isOpen: shouldOpen }, async () => {
            if (shouldOpen) {
                let items = await notificationService_1.notificationService.getNotificationList();
                let count = this.getNumUnreadItems(items);
                Notifications.updateCount(count);
                this.setState({ ...this.state, items, count, loading: false });
            }
        });
    }
    getPopupStyle() {
        let containerBoundingRect = this.containerElementRef.current?.getBoundingClientRect();
        return {
            right: window.innerWidth - (containerBoundingRect?.right ?? 0) - POPUP_RIGHT_OFFSET
        };
    }
    onMouseDown(e) {
        if (!this.containerElementRef.current) {
            return;
        }
        let target = e.target;
        try {
            this.setIsOpen(this.containerElementRef.current.contains(target));
        }
        catch {
        }
    }
    onKeyDown(e) {
        if (e.key === keyNames_1.keyNames.tab || e.key === keyNames_1.keyNames.enter || e.key === keyNames_1.keyNames.space || e.shiftKey) {
            return;
        }
        this.setIsOpen(false);
    }
    async onItemClick(item) {
        this.setIsOpen(false);
        await notificationService_1.notificationService.save(item, types_1.eCentralServiceNotificationAction.click);
        await openExternal_1.openExternal.open(wavesData_1.wavesData.notificationLink(item.url));
        await Notifications.sync();
    }
    setIsOpen(isOpen) {
        this.setState({ ...this.state, isOpen: isOpen });
    }
    static async sync(callback) {
        let isLoggedIn = Notifications.sInstances[0]?.props.isLoggedIn;
        let count = -1;
        let openInstance;
        if (isLoggedIn) {
            count = await notificationService_1.notificationService.getCount();
            openInstance = Notifications.sInstances.find(instance => instance.state.isOpen);
        }
        Notifications.updateCount(count);
        if (openInstance) {
            let items = await notificationService_1.notificationService.getNotificationList();
            openInstance.setState({ ...openInstance.state, items }, callback);
        }
    }
    static updateCount(count) {
        Notifications.sInstances.forEach(instance => instance.setState({ ...instance.state, count }));
    }
    async setItemIsRead(item) {
        this.setMenuItemAction(item, types_1.eNotificationAction.toggleRead);
        await notificationService_1.notificationService.save(item, item.isRead ? types_1.eCentralServiceNotificationAction.markAsUnread : types_1.eCentralServiceNotificationAction.markAsRead);
        await Notifications.sync(() => {
            this.menuSetIsOpen.notify(false);
            this.setMenuItemAction(item, types_1.eNotificationAction.none);
        });
    }
    async clearItem(item) {
        this.setMenuItemAction(item, types_1.eNotificationAction.clear);
        await notificationService_1.notificationService.save(item, types_1.eCentralServiceNotificationAction.clear);
        await Notifications.sync(() => {
            this.menuSetIsOpen.notify(false);
            this.setMenuItemAction(item, types_1.eNotificationAction.none);
        });
    }
    setMenuItemAction(item, action) {
        let items = this.state.items.map(it => it.guid === item.guid ? { ...it, inProcessAction: action } : it);
        this.setState({ ...this.state, items });
    }
}
exports.Notifications = Notifications;
Notifications.sInstances = [];
Notifications.sId = 0;
Notifications.iconColors = new Map([
    ["waves", "#2749F8"],
    ["envelope", "#8B2FF8"],
    ["error", "#F11944"],
    ["gift", "#339048"]
]);
(() => {
    document.addEventListener("mousedown", e => Notifications.sInstances.forEach(instance => instance.state.isOpen && instance.onMouseDown(e)));
    document.addEventListener("keydown", e => Notifications.sInstances.forEach(instance => instance.state.isOpen && instance.onKeyDown(e)));
})();
__decorate([
    decorators_1.bind
], Notifications.prototype, "onOpenClick", null);
__decorate([
    decorators_1.bind
], Notifications.prototype, "onMouseDown", null);
__decorate([
    decorators_1.bind
], Notifications.prototype, "onKeyDown", null);
