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
exports.Header = void 0;
const React = __importStar(require("react"));
const onlineStatusContext_1 = require("../../contexts/onlineStatusContext");
const session_1 = require("../../../session/session");
const translation_1 = require("../../../services/translation/translation");
const types_1 = require("../../../services/network/types");
const componentDecorators_1 = require("../componentDecorators");
const tourButton_1 = require("./tourButton");
const tour_1 = require("../../tour/tour");
const osService_1 = require("../../../services/os/osService");
const notifications_1 = require("./notifications");
const offlineStatusIcon_1 = __importDefault(require("../icons/offlineStatusIcon"));
const refreshIcon_1 = __importDefault(require("../icons/refreshIcon"));
const userControls_1 = __importDefault(require("./userControls"));
class Header extends React.Component {
    constructor(props) {
        super(props);
        this.state = {};
    }
    render() {
        let onlineStatus = this.context;
        let onlineStatusComponent = null;
        let userControls = null;
        switch (onlineStatus) {
            case types_1.eOnlineStatus.noNetwork:
                onlineStatusComponent = React.createElement("label", { className: "offlineMessage" },
                    React.createElement(offlineStatusIcon_1.default, null),
                    " ",
                    translation_1.translation.WELCOME_AND_LOGIN__NO_NETWORK);
                break;
            case types_1.eOnlineStatus.slowConnection:
            case types_1.eOnlineStatus.online:
            default:
        }
        if (onlineStatus !== types_1.eOnlineStatus.noNetwork) {
            userControls = React.createElement(React.Fragment, null,
                session_1.session.currentlyLoggedIn && React.createElement(refreshIcon_1.default, { key: "refresh", onClick: e => this.onRefreshClick(e) }),
                !(osService_1.osService.metadata.isAIO || osService_1.osService.metadata.isVenue) && React.createElement(notifications_1.Notifications, { key: "notifications", isLoggedIn: session_1.session.currentlyLoggedIn }),
                React.createElement(userControls_1.default, { key: "userControls", isLoggedIn: session_1.session.currentlyLoggedIn, userName: session_1.session.currentUserName }));
        }
        return React.createElement("div", { className: "viewHeader" },
            React.createElement("label", { className: "title", "aria-hidden": true },
                this.props.title,
                " ",
                this.props.titleChild),
            React.createElement("label", { className: "screenReaderOnly", role: "heading", "aria-level": 3, "aria-label": this.props.title }),
            !osService_1.osService.metadata.isAIO && session_1.session.currentlyLoggedIn && tour_1.tourService.hasTours() && React.createElement(tourButton_1.TourButton, null),
            this.props.children,
            onlineStatusComponent,
            userControls);
    }
    async onRefreshClick(_) {
        await session_1.session.refresh("Refresh button");
    }
}
exports.Header = Header;
Header.contextType = onlineStatusContext_1.OnlineStatusContext;
__decorate([
    componentDecorators_1.stopEvent
], Header.prototype, "onRefreshClick", null);
