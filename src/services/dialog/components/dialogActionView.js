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
exports.DialogActionView = void 0;
const React = __importStar(require("react"));
const types_1 = require("../types");
const translation_1 = require("../../translation/translation");
const common_1 = require("../../../areas/shared/common");
const utils_1 = require("../../utils");
class DialogActionView extends React.Component {
    constructor(props) {
        super(props);
        this.dialogActionViewButtonRef = React.createRef();
        this.state = {};
    }
    componentDidMount() {
        this.props.autoFocus && setTimeout(() => this.dialogActionViewButtonRef.current?.focus(), common_1.FOCUS_MS);
    }
    render() {
        let value = this.props.info.caption;
        if (!value) {
            switch (this.props.info.dialogResult) {
                case types_1.eDialogResult.ok:
                    value = translation_1.translation.GENERIC__DIALOG__OK_TITLE;
                    break;
                case types_1.eDialogResult.cancel:
                    value = translation_1.translation.GENERIC__DIALOG__CANCEL_TITLE;
                    break;
            }
            value = value || this.props.info.key;
        }
        return React.createElement("button", { type: "button", ref: this.dialogActionViewButtonRef, className: this.props.info.className, onClick: () => this.props.onClick(this.props.info), "aria-label": (0, utils_1.stringFormat)(translation_1.translation.GENERIC__DIALOG_BUTTON_TITLE__ACCESSIBILITY, this.props.accessibility?.label || "", value) }, value);
    }
    ;
}
exports.DialogActionView = DialogActionView;
