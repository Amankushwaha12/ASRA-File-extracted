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
const React = __importStar(require("react"));
const lodash_1 = require("lodash");
const types_1 = require("../../services/dialog/types");
const simpleDialogButton_1 = require("./simpleDialogButton");
const imageIcon_1 = require("../shared/icons/imageIcon");
const tour_1 = require("../tour/tour");
const DialogConfirmation = (props) => {
    let titleLblID = (0, lodash_1.uniqueId)("lblDialogConfirmationTitle");
    let messageLblID = (0, lodash_1.uniqueId)("lblDialogConfirmationMessage");
    let actionLblID = (0, lodash_1.uniqueId)("lblDialogConfirmationAction");
    let closeAction = () => {
        props.close({ resultType: types_1.eDialogResult.ok });
        props.exitTour && tour_1.tourService.stopTour();
    };
    return React.createElement(React.Fragment, null,
        React.createElement(imageIcon_1.MemoizedIcon, { imageUri: props.iconUri, key: "icon" }),
        React.createElement("label", { className: "title", key: "title", "aria-hidden": true, id: titleLblID }, props.title),
        React.createElement("label", { className: "message", key: "message", "aria-hidden": true, id: messageLblID },
            props.message,
            props.messageChildren),
        React.createElement("div", { className: "actions", key: "actions", "aria-hidden": true },
            props.captionLabel && React.createElement("div", { className: "screenReaderOnly", id: actionLblID }, props.caption),
            React.createElement(simpleDialogButton_1.SimpleDialogButton, { caption: props.caption, onClick: closeAction, autoFocus: true, accessibility: { labelledBy: `${titleLblID} ${messageLblID} ${props.captionLabel ? actionLblID : ''}` }, className: props.captionClassName ?? "continue" }),
            props.actionChildren));
};
exports.default = DialogConfirmation;
