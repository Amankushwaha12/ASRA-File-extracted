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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MemoizedExternalLink = exports.ExternalLink = exports.ePopupDirection = void 0;
const React = __importStar(require("react"));
const common_1 = require("../common");
const translation_1 = require("../../../services/translation/translation");
const themeContext_1 = require("../../contexts/themeContext");
const openExternal_1 = require("../../../services/externalProcess/openExternal");
const session_1 = require("../../../session/session");
const classnames_1 = __importDefault(require("classnames"));
const POPUP_SPACING = 10;
const SINGLE_CLICK_COPIES_THRESHOLD = 2;
const ANCHOR_CSS_CLASS = "anchor";
const FADE_OUT_TIME = 3000;
const CLICK_COUNT_RESET_TIME = 4000;
var eClicksForClipboardCopy;
(function (eClicksForClipboardCopy) {
    eClicksForClipboardCopy[eClicksForClipboardCopy["multiple"] = 4] = "multiple";
    eClicksForClipboardCopy[eClicksForClipboardCopy["single"] = 1] = "single";
})(eClicksForClipboardCopy || (eClicksForClipboardCopy = {}));
var eClipboardCopyTimer;
(function (eClipboardCopyTimer) {
    eClipboardCopyTimer[eClipboardCopyTimer["popup"] = 0] = "popup";
    eClipboardCopyTimer[eClipboardCopyTimer["reset"] = 1] = "reset";
})(eClipboardCopyTimer || (eClipboardCopyTimer = {}));
var ePopupDirection;
(function (ePopupDirection) {
    ePopupDirection[ePopupDirection["inlineStart"] = 0] = "inlineStart";
    ePopupDirection[ePopupDirection["inlineEnd"] = 1] = "inlineEnd";
})(ePopupDirection || (exports.ePopupDirection = ePopupDirection = {}));
class ExternalLink extends React.Component {
    constructor(props) {
        super(props);
        this.anchorRef = React.createRef();
        this.fadeOut = false;
        this.popupTimeoutID = null;
        this.resetTimeoutID = null;
        this.state = {
            clickCount: 0,
            popupVisible: false
        };
    }
    componentDidMount() {
        ExternalLink.sInstances.push(this);
    }
    componentWillUnmount() {
        let index = ExternalLink.sInstances.findIndex(other => other === this);
        if (index >= 0) {
            ExternalLink.sInstances.splice(index, 1);
        }
        this.stopTimer(eClipboardCopyTimer.popup);
        this.stopTimer(eClipboardCopyTimer.reset);
    }
    async onLinkClick(e) {
        let newState = this.state;
        e.stopPropagation();
        e.preventDefault();
        if (!!this.props.uri) {
            await openExternal_1.openExternal.open(this.props.uri);
        }
        else if (!!this.props.path) {
            await openExternal_1.openExternal.openFile(this.props.path);
        }
        newState = { ...newState, clickCount: this.state.clickCount + 1 };
        if (newState.clickCount >= ExternalLink.totalClicksForCopy) {
            newState = await this.copyToClipboardAndShowPopup(newState);
        }
        this.setState(newState, () => {
            if (newState.popupVisible) {
                this.startTimer(eClipboardCopyTimer.popup);
            }
            else {
                this.stopTimer(eClipboardCopyTimer.popup);
            }
            this.startTimer(eClipboardCopyTimer.reset);
        });
        await this.sendAnalyticsEvents();
    }
    startTimer(which) {
        this.stopTimer(which);
        switch (which) {
            case eClipboardCopyTimer.popup:
                this.popupTimeoutID = setTimeout(() => {
                    this.hidePopup(true);
                    this.popupTimeoutID = null;
                }, FADE_OUT_TIME);
                break;
            case eClipboardCopyTimer.reset:
                this.resetTimeoutID = setTimeout(() => {
                    this.resetClickCount();
                    this.resetTimeoutID = null;
                }, CLICK_COUNT_RESET_TIME);
                break;
        }
    }
    stopTimer(which) {
        switch (which) {
            case eClipboardCopyTimer.popup:
                if (this.popupTimeoutID) {
                    clearTimeout(this.popupTimeoutID);
                    this.popupTimeoutID = null;
                }
                break;
            case eClipboardCopyTimer.reset:
                if (this.resetTimeoutID) {
                    clearTimeout(this.resetTimeoutID);
                    this.resetTimeoutID = null;
                }
                break;
        }
    }
    resetClickCount() {
        this.setState({ ...this.state, clickCount: 0 });
        this.stopTimer(eClipboardCopyTimer.reset);
    }
    render() {
        const anchorProps = !!this.props.ignoreTabIndex ? { tabIndex: common_1.TAB_INDEX_IGNORE } : {};
        const className = (0, classnames_1.default)(ANCHOR_CSS_CLASS, { "hotspotItem": this.props.hotspotItem });
        const theme = this.context;
        return React.createElement("div", { className: `externalLink ${this.props.className || ""}` },
            React.createElement("a", { draggable: false, href: "#", title: "", className: className, ref: this.anchorRef, "aria-label": this.props.accessibility?.label, "aria-labelledby": this.props.accessibility?.labelledBy, "aria-describedby": this.props.accessibility?.ariaDescribedBy, onClick: e => this.onLinkClick(e), "data-tour-id": this.props.tourID, ...anchorProps }, this.props.description),
            this.props.children,
            this.state.popupVisible && React.createElement("span", { className: this.getPopupClass(), style: this.getPopupStyle() },
                React.createElement("img", { src: `../res/images/misc/${theme}/clipboard.svg`, "aria-hidden": true }),
                React.createElement("label", null, translation_1.translation.SUPPORT__LINK_COPIED_TO_CLIPBOARD),
                React.createElement("label", null, translation_1.translation.SUPPORT__OPEN_BROWSER_AND_PASTE)));
    }
    async copyToClipboardAndShowPopup(newState) {
        if (document.hasFocus()) {
            if (!!this.props.uri) {
                await navigator.clipboard.writeText(this.props.uri);
            }
            if (!!this.props.path) {
                await navigator.clipboard.writeText(this.props.path);
            }
        }
        ExternalLink.totalClicksForCopy = (++ExternalLink.totalCopies >= SINGLE_CLICK_COPIES_THRESHOLD)
            ? eClicksForClipboardCopy.single
            : eClicksForClipboardCopy.multiple;
        return this.showPopup(newState);
    }
    showPopup(newState) {
        ExternalLink.hideOtherPopups(this.anchorRef.current);
        return { ...newState, popupVisible: true };
    }
    hidePopup(fadeOut) {
        this.fadeOut = fadeOut;
        this.stopTimer(eClipboardCopyTimer.popup);
        this.setState({ ...this.state, popupVisible: false });
    }
    static hideOtherPopups(currentAnchor) {
        ExternalLink.sInstances.forEach(instance => instance.state.popupVisible && instance.anchorRef.current !== currentAnchor && instance.hidePopup(false));
    }
    getPopupClass() {
        let result = "clipboardNotice";
        if (!this.state.popupVisible && this.fadeOut) {
            result = `${result} fadeOut`;
        }
        return result;
    }
    getPopupStyle() {
        let result = {
            visibility: "hidden",
        };
        if (this.state.popupVisible) {
            const linkBoundingRect = this.anchorRef.current?.getBoundingClientRect();
            switch (this.props.popupDirection) {
                case ePopupDirection.inlineEnd:
                default:
                    result.left = linkBoundingRect.right + POPUP_SPACING;
                    break;
                case ePopupDirection.inlineStart:
                    result.right = document.body.offsetWidth - (linkBoundingRect.left - POPUP_SPACING);
                    break;
            }
            result.top = linkBoundingRect.top + linkBoundingRect.height / 2;
            result.transform = "translateY(-50%)";
            delete result.visibility;
        }
        return result;
    }
    async sendAnalyticsEvents() {
        if (this.props.analyticsEvents) {
            await session_1.session.runAnalyticsEvent(this.props.analyticsEvents);
        }
    }
}
exports.ExternalLink = ExternalLink;
ExternalLink.sInstances = [];
ExternalLink.contextType = themeContext_1.ThemeContext;
ExternalLink.totalClicksForCopy = eClicksForClipboardCopy.multiple;
ExternalLink.totalCopies = 0;
(() => {
    if (typeof (document) !== "undefined") {
        document.addEventListener("mousedown", e => ExternalLink.hideOtherPopups(e.target));
        document.addEventListener("wheel", e => ExternalLink.hideOtherPopups(e.target));
    }
})();
exports.MemoizedExternalLink = React.memo(ExternalLink);
