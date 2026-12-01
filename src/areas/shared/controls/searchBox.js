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
const React = __importStar(require("react"));
const translation_1 = require("../../../services/translation/translation");
const common_1 = require("../common");
const sessionContext_1 = require("../../contexts/sessionContext");
const react_1 = require("react");
const classnames_1 = __importDefault(require("classnames"));
const SearchBox = (props) => {
    let context = React.useContext(sessionContext_1.SessionContext);
    let className = (0, classnames_1.default)("searchBox", { "defaultOpen": context.searchDefaultOpen });
    let ariaLiveRef = React.useRef(null);
    (0, react_1.useEffect)(() => {
        if (ariaLiveRef.current) {
            ariaLiveRef.current.innerText = "\u00A0";
            setTimeout(() => {
                if (ariaLiveRef.current) {
                    ariaLiveRef.current.innerText = props.ariaLive || "";
                }
            }, 50);
        }
    }, [props.ariaLive]);
    return React.createElement(React.Fragment, null,
        React.createElement("div", { className: "screenReaderOnly", ref: ariaLiveRef, role: "status", "aria-live": "polite", "aria-atomic": "true" }),
        React.createElement("input", { type: "search", results: 5, name: "omniSearchBox", value: props.value, className: className, placeholder: translation_1.translation.GENERAL__SEARCH, role: "searchbox", tabIndex: common_1.TAB_INDEX_AUTO, "aria-label": props.ariaLabel, "data-tour-id": "searchBox", onChange: e => props.onChange(e), onFocus: () => context.setSearchDefaultOpen(false) }));
};
exports.default = SearchBox;
