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
exports.RoundedCheckbox = void 0;
const React = __importStar(require("react"));
const classnames_1 = __importDefault(require("classnames"));
const keyNames_1 = require("../keyNames");
const translation_1 = require("../../../services/translation/translation");
const utils_1 = require("../../../services/utils");
const osService_1 = require("../../../services/os/osService");
const types_1 = require("../../../services/os/types");
const common_1 = require("../common");
const SCREEN_READER_ARIA_LIVE_MS = 250;
class RoundedCheckbox extends React.Component {
    constructor(props) {
        super(props);
        this.id = ++RoundedCheckbox.sID;
        this.inputRef = React.createRef();
        this.ariaLiveRef = React.createRef();
        this.state = {};
    }
    componentDidUpdate(prevProps, prevState) {
        if (this.props.checked !== prevProps.checked) {
            this.announceInScreenReader();
        }
    }
    render() {
        let { checked, caption, children, isRadioButton, accessibility, focus, autoFocus, className, dataName, disabled } = { ...this.props };
        let id = `rcbInternalID${this.id.toString()}`;
        let wrapperClasses = (0, classnames_1.default)(className, "roundedCheckbox", { radio: isRadioButton, disabled }, checked);
        let inputClasses = (0, classnames_1.default)("checkbox", { radio: isRadioButton, checked }, "focusListItem", "focusTabItem");
        let showCaption = !!caption || !!children;
        let role = accessibility?.role ?? (isRadioButton ? "radio" : "checkbox");
        let renderAriaLive = osService_1.osService.osType === types_1.eOSType.windows;
        return React.createElement("span", { className: wrapperClasses, role: "presentation", onClick: e => this.onClick(e) },
            React.createElement("div", { id: id, ref: this.inputRef, className: inputClasses, "data-name": dataName, tabIndex: disabled ? common_1.TAB_INDEX_IGNORE : focus?.tabIndex, autoFocus: autoFocus, onKeyUp: e => this.onKeyUp(e), onKeyDown: e => this.onKeyDown(e), defaultChecked: checked, role: role, "aria-label": accessibility?.label, "aria-labelledby": accessibility?.labelledBy, "aria-hidden": accessibility?.hidden, "aria-checked": checked, "aria-disabled": disabled, "data-automation-role": this.props.automationRole }),
            showCaption && React.createElement("label", { className: "caption", "aria-hidden": true, htmlFor: id },
                caption,
                children),
            renderAriaLive && React.createElement("div", { className: "screenReaderOnly", "aria-live": "polite", tabIndex: common_1.TAB_INDEX_IGNORE, ref: this.ariaLiveRef }));
    }
    onClick(e) {
        this.handleEvent(e);
    }
    handleEvent(e) {
        if (this.props.disabled) {
            e.stopPropagation();
            e.preventDefault();
            return;
        }
        if (this.props.onClick) {
            e.stopPropagation();
            e.preventDefault();
            this.props.onClick(e);
        }
    }
    onKeyUp(e) {
        if (e.key === keyNames_1.keyNames.space) {
            this.handleEvent(e);
            e.preventDefault();
        }
    }
    onKeyDown(e) {
        if (e.key === keyNames_1.keyNames.enter && !this.props.dontHandleEnterKeyDown) {
            this.handleEvent(e);
        }
        if (this.ariaLiveRef.current) {
            this.ariaLiveRef.current.innerText = "";
        }
    }
    announceInScreenReader() {
        let state = this.props.checked ? translation_1.translation.GENERAL__CHECKED_ACCESSIBILITY : translation_1.translation.GENERAL__UNCHECKED_ACCESSIBILITY;
        let announcement = (0, utils_1.stringFormat)(state, this.props.accessibility?.label || "", state);
        if (this.ariaLiveRef.current && !RoundedCheckbox.announcing) {
            this.ariaLiveRef.current.innerText = announcement;
            RoundedCheckbox.announcing = true;
            setTimeout(() => {
                if (this.ariaLiveRef.current) {
                    this.ariaLiveRef.current.innerText = "";
                    RoundedCheckbox.announcing = false;
                }
            }, SCREEN_READER_ARIA_LIVE_MS);
        }
    }
}
exports.RoundedCheckbox = RoundedCheckbox;
RoundedCheckbox.sID = 0;
RoundedCheckbox.announcing = false;
