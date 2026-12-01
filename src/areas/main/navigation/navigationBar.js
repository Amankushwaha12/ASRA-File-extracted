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
exports.NavigationBar = void 0;
const React = __importStar(require("react"));
const common_1 = require("../common");
const translation_1 = require("../../../services/translation/translation");
const navigationBarItem_1 = require("./navigationBarItem");
const utils_1 = require("../../../services/utils");
const osService_1 = require("../../../services/os/osService");
const types_1 = require("../../../services/os/types");
const decorators_1 = require("../../../services/decorators/decorators");
const lodash_1 = require("lodash");
const common_2 = require("../../../services/initialization/behaviours/common");
const scrollbar_1 = __importDefault(require("../../shared/controls/scrollbar"));
class NavigationBar extends React.Component {
    constructor() {
        super(...arguments);
        this.debouncedResize = (0, lodash_1.debounce)(() => this.onResize(), common_2.RENDER_DEBOUNCE_MS);
    }
    componentDidMount() {
        window.addEventListener("resize", this.debouncedResize);
    }
    componentWillUnmount() {
        window.removeEventListener("resize", this.debouncedResize);
    }
    onResize() {
        this.setState({ ...this.state });
    }
    render() {
        let viewKeys = Object.keys(common_1.MAIN_VIEWS);
        let announcementRef = React.createRef();
        let onClick = (action) => {
            if (osService_1.osService.osType === types_1.eOSType.mac && announcementRef.current) {
                announcementRef.current.innerText = (0, utils_1.stringFormat)(translation_1.translation.GENERAL__SELECTED_ACCESSIBILITY, action.text);
            }
            this.props.onClick(action);
        };
        let actions = viewKeys.reduce((filteredActions, actionKey) => {
            let action = common_1.MAIN_VIEWS[actionKey];
            let selected = action === this.props.activeView;
            let inactive = (0, common_1.isMainViewInactive)(action, this.props.externalRequestMode, this.props.outdatedVersion);
            let onAction = inactive ? () => { } : () => onClick(action);
            let actionElement = React.createElement("li", { key: actionKey, className: actionKey, role: "row" },
                React.createElement(navigationBarItem_1.NavigationBarItem, { selected: selected, action: action, inactive: inactive, onAction: onAction }));
            action.visible && filteredActions.push(actionElement);
            return filteredActions;
        }, []);
        return React.createElement("nav", { className: "navigationBar" },
            React.createElement("label", { role: "heading", "aria-level": 2, "aria-label": translation_1.translation.GENERAL__NAVIGATION__ACCESSIBILITY }),
            React.createElement(scrollbar_1.default, null,
                React.createElement("ul", { className: "list navigationList focusListContainer hotspotContainer focusTabContainer", role: "table", "aria-label": translation_1.translation.GENERAL__NAVIGATION__ACCESSIBILITY }, actions)),
            React.createElement("div", { className: "screenReaderOnly", "aria-live": "polite", ref: announcementRef }));
    }
}
exports.NavigationBar = NavigationBar;
__decorate([
    decorators_1.bind
], NavigationBar.prototype, "onResize", null);
exports.default = NavigationBar;
