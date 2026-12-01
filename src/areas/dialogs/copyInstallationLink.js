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
exports.eInstallationLinkType = exports.CopyInstallationLink = void 0;
const React = __importStar(require("react"));
const types_1 = require("../../services/dialog/types");
const translation_1 = require("../../services/translation/translation");
const simpleDialogButton_1 = require("./simpleDialogButton");
const imageIcon_1 = __importDefault(require("../shared/icons/imageIcon"));
class CopyInstallationLink extends React.Component {
    constructor(props) {
        super(props);
        this.textareaRef = React.createRef();
        this.state = {};
    }
    componentDidMount() {
        requestAnimationFrame(() => this.resizeTextarea());
    }
    resizeTextarea() {
        const textarea = this.textareaRef.current;
        if (!textarea)
            return;
        textarea.style.height = "auto";
        textarea.style.height = textarea.scrollHeight + "px";
    }
    render() {
        let title, message;
        switch (this.props.type) {
            case eInstallationLinkType.install:
                title = translation_1.translation.COPY_TO_CLIPBOARD_INSTALLATION_MESSAGE;
                message = translation_1.translation.REMOTE_CONFIRMATION__INSTALLATION__MESSAGE;
                break;
            case eInstallationLinkType.activate:
                title = translation_1.translation.COPY_TO_CLIPBOARD_ACTIVATION_MESSAGE;
                message = translation_1.translation.REMOTE_CONFIRMATION__ACTIVATION__MESSAGE;
                break;
            case eInstallationLinkType.deactivate:
                title = translation_1.translation.COPY_TO_CLIPBOARD_DEACTIVATION_MESSAGE;
                message = translation_1.translation.REMOTE_CONFIRMATION__DEACTIVATION__MESSAGE;
                break;
        }
        return React.createElement(React.Fragment, null,
            React.createElement(imageIcon_1.default, { imageUri: "dialogs/notice.svg", key: "icon" }),
            React.createElement("label", { className: "title", key: "title" }, title),
            React.createElement("div", { className: "noticeMessage", key: "message" }, message),
            React.createElement("textarea", { readOnly: true, ref: this.textareaRef, className: "message", key: "message1", rows: 1, value: this.props.link }),
            React.createElement("div", { className: "actions", key: "actions" },
                React.createElement(simpleDialogButton_1.SimpleDialogButton, { caption: translation_1.translation.GENERIC__DIALOG__CLOSE_TITLE, onClick: () => this.onClose(), autoFocus: true })));
    }
    async onClose() {
        this.props.close({ resultType: types_1.eDialogResult.ok, resultObject: null });
    }
}
exports.CopyInstallationLink = CopyInstallationLink;
var eInstallationLinkType;
(function (eInstallationLinkType) {
    eInstallationLinkType[eInstallationLinkType["install"] = 0] = "install";
    eInstallationLinkType[eInstallationLinkType["activate"] = 1] = "activate";
    eInstallationLinkType[eInstallationLinkType["deactivate"] = 2] = "deactivate";
})(eInstallationLinkType || (exports.eInstallationLinkType = eInstallationLinkType = {}));
