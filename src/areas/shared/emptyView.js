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
exports.EmptyView = void 0;
const React = __importStar(require("react"));
const translation_1 = require("../../services/translation/translation");
const session_1 = require("../../session/session");
const componentDecorators_1 = require("./componentDecorators");
const createAccountLink_1 = __importDefault(require("./controls/createAccountLink"));
const loginButton_1 = __importDefault(require("./controls/loginButton"));
const actionFooter_1 = require("../footer/actionFooter");
const types_1 = require("../main/types");
class EmptyView extends React.Component {
    constructor(props) {
        super(props);
        this.state = { isLoginDialogShow: false };
    }
    render() {
        return React.createElement("div", { className: `${this.props.className} empty` },
            React.createElement("div", { className: "action" },
                React.createElement("label", { className: "title" }, translation_1.translation.PRODUCTS__EMPTY_VIEW__TO_MANAGE_PRODUCTS),
                React.createElement(loginButton_1.default, { className: "large", autofocus: true, onClick: e => this.onLoginClick(e), hidden: this.state.isLoginDialogShow }),
                React.createElement(createAccountLink_1.default, null)),
            React.createElement(actionFooter_1.ActionFooter, { parentView: types_1.eMainViewType.products }));
    }
    async onLoginClick(_) {
        let loggedInSuccess = false;
        try {
            loggedInSuccess = await session_1.session.login();
        }
        finally {
            if (!loggedInSuccess) {
                this.setState({ ...this.state, isLoginDialogShow: false });
            }
        }
    }
}
exports.EmptyView = EmptyView;
__decorate([
    componentDecorators_1.stopEvent
], EmptyView.prototype, "onLoginClick", null);
