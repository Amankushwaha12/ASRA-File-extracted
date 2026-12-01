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
exports.BundleContent = void 0;
const React = __importStar(require("react"));
const componentDecorators_1 = require("../componentDecorators");
const session_1 = require("../../../session/session");
const dialogService_1 = require("../../../services/dialog/dialogService");
const translation_1 = require("../../../services/translation/translation");
const types_1 = require("../../../services/dialog/types");
const actions_1 = require("../../../services/dialog/actions");
const buttonWithHover_1 = require("../icons/buttonWithHover");
const common_1 = require("../common");
const utils_1 = require("../../../services/utils");
const bundleContentView_1 = __importDefault(require("../../dialogs/bundleContentView"));
class BundleContent extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            bundleContent: []
        };
    }
    componentDidMount() {
        session_1.session.getBundleContent(this.props.versionID).then(res => {
            this.setState({ bundleContent: res });
        });
    }
    render() {
        const { bundleContent } = this.state;
        let tooltip = this.props.accessibility?.label ?? (0, utils_1.stringFormat)(translation_1.translation.GENERAL__BUNDLE_CONTENT_TITLE__ACCESSIBILITY, this.props.productName);
        let accessibility = {
            label: tooltip,
            role: "button"
        };
        return (bundleContent.length > 1) && React.createElement(buttonWithHover_1.ButtonWithHover, { imageUri: "library.svg", hoverImageUri: "library-hover.svg", classes: "bundleContent focusTabItem", tooltip: tooltip, accessibility: accessibility, onClick: (e) => this.onClick(e), focus: common_1.FOCUSABLE });
    }
    async onClick(_) {
        const { bundleContent } = this.state;
        let dialogInfo = {
            title: `${this.props.productName} ${translation_1.translation.PRODUCTS__BUNDLE_CONTENT__TITLE}`,
            customContentClass: bundleContentView_1.default,
            className: "bundleContent generic",
            closeable: true,
            bundleContent: bundleContent,
            actions: [new actions_1.DialogActionButton("ok", types_1.eDialogResult.ok)]
        };
        await dialogService_1.dialogService.showDialog(dialogInfo);
    }
}
exports.BundleContent = BundleContent;
__decorate([
    componentDecorators_1.stopEvent
], BundleContent.prototype, "onClick", null);
