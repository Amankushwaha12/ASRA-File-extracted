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
exports.DialogView = void 0;
const React = __importStar(require("react"));
const types_1 = require("../types");
const dialogService_1 = require("../dialogService");
const componentDecorators_1 = require("../../../areas/shared/componentDecorators");
const decorators_1 = require("../../decorators/decorators");
const dialogActionView_1 = require("./dialogActionView");
const keyNames_1 = require("../../../areas/shared/keyNames");
const translation_1 = require("../../translation/translation");
const eventHandler_1 = require("../../async/eventHandler");
const closeIcon_1 = __importDefault(require("../../../areas/shared/icons/closeIcon"));
const INITIAL_STATE = {
    info: {
        title: "",
        closeable: true,
        className: ""
    },
};
class DialogView extends React.Component {
    constructor(props) {
        super(props);
        this.dialogRef = React.createRef();
        this.onBeforeClose = new eventHandler_1.EventHandler();
        this.state = { ...INITIAL_STATE };
    }
    render() {
        let { title, message, customContentClass, className, args, actions, closeable, dialogTabIndex, ...others } = { ...this.state.info };
        let content = message;
        let actionComponents = actions && React.createElement("div", { className: "actions" }, actions.map(action => React.createElement(dialogActionView_1.DialogActionView, { key: action.key, info: action, onClick: action => this.onAction(action), accessibility: { label: this.state.info.title }, autoFocus: actions.length === 1 })));
        if (!content && customContentClass) {
            const CustomContent = customContentClass;
            content = React.createElement(CustomContent, { info: this.state.info, args: args, close: this.close, onBeforeClose: this.onBeforeClose, setResultObject: this.setResultObject, ...others });
        }
        return React.createElement("dialog", { className: className, ref: this.dialogRef, onCancel: this.onCancel, onClose: this.onClose },
            React.createElement("div", { className: "header" },
                title && React.createElement("label", { className: "title" }, title),
                closeable && React.createElement(closeIcon_1.default, { onClick: () => this.close({ resultType: types_1.eDialogResult.cancel }), accessibility: {
                        label: translation_1.translation.GENERIC__DIALOG__CLOSE_TITLE
                    } })),
            React.createElement("div", { className: "content", role: "presentation" },
                React.createElement("label", { className: "screenReaderOnly", role: "heading", "aria-level": 2, "aria-label": this.state.info.title }),
                content),
            actionComponents);
    }
    setResultObject(resultObject) {
        this.resultObject = resultObject;
    }
    close(result) {
        this.onBeforeClose.notify(result);
        if (this.resultObject) {
            result = { ...result, resultObject: this.resultObject };
            delete this.resultObject;
        }
        document.removeEventListener("keyup", this.onKeyUp);
        this.setState(INITIAL_STATE, () => {
            dialogService_1.dialogService.close(result);
            this.dialogRef.current?.close();
        });
    }
    onAction(action) {
        if (action) {
            if (!action.keepDialogOpen) {
                this.close({ resultType: action.dialogResult });
            }
            if (action.action) {
                action.action();
            }
        }
    }
    show(dialogInfo) {
        document.addEventListener("keyup", this.onKeyUp);
        this.setState({
            info: dialogInfo
        }, () => {
            this.dialogRef.current?.showModal();
            setTimeout(() => this.dialogRef.current?.classList.add("visible"));
        });
    }
    onKeyUp(e) {
        if (e.key === keyNames_1.keyNames.enter && this.state.info.actions) {
            let okAction = this.state.info.actions.find(action => action.dialogResult === types_1.eDialogResult.ok);
            if (okAction) {
                this.onAction(okAction);
            }
        }
        else if (e.key === keyNames_1.keyNames.escape && this.state.info.closeable) {
            if (this.state.info.actions) {
                let cancelAction = this.state.info.actions.find(action => action.dialogResult === types_1.eDialogResult.cancel);
                if (cancelAction) {
                    this.onAction(cancelAction);
                }
                else {
                    this.close({ resultType: types_1.eDialogResult.cancel });
                }
            }
            else {
                this.close({ resultType: types_1.eDialogResult.cancel });
            }
        }
        if (e.key !== keyNames_1.keyNames.escape) {
            e.preventDefault();
            e.stopPropagation();
        }
    }
    onCancel(e) {
    }
    onClose(e) {
        if (!!this.state.info.className) {
            this.show(this.state.info);
        }
    }
}
exports.DialogView = DialogView;
__decorate([
    decorators_1.bind
], DialogView.prototype, "setResultObject", null);
__decorate([
    decorators_1.bind
], DialogView.prototype, "close", null);
__decorate([
    decorators_1.bind
], DialogView.prototype, "onKeyUp", null);
__decorate([
    decorators_1.bind,
    componentDecorators_1.stopEvent
], DialogView.prototype, "onCancel", null);
__decorate([
    decorators_1.bind
], DialogView.prototype, "onClose", null);
