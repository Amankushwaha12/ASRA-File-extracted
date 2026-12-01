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
const productIcon_1 = require("../../../services/productIcon/productIcon");
const common_1 = require("../../../services/productIcon/common");
const ProductIcon = props => {
    const noIcon = React.createElement("img", { className: "productIcon", draggable: false, src: productIcon_1.productIcon.logo, "aria-hidden": true });
    const [isFallBack, setIsFallback] = React.useState(false);
    const imageUrl = productIcon_1.productIcon.getCurrentIcon(props.productImageFileName);
    React.useEffect(() => {
        if (!props.hasImageFileName || isFallBack || (productIcon_1.productIcon.isResolved(props.productImageFileName) && productIcon_1.productIcon.getCurrentIcon(props.productImageFileName) === imageUrl)) {
            return;
        }
        let listenerID = productIcon_1.productIcon.onIconResolved.subscribe(iconResolved => {
            if (iconResolved.productImageFileName !== props.productImageFileName) {
                return;
            }
            listenerID && productIcon_1.productIcon.onIconResolved.unsubscribeByID(listenerID);
            listenerID = 0;
            setTimeout(() => setIsFallback(true), common_1.IMAGE_RELOAD_TIMEOUT_MS);
        });
        return () => {
            listenerID && productIcon_1.productIcon.onIconResolved.unsubscribeByID(listenerID);
        };
    });
    if (!props.hasImageFileName) {
        return noIcon;
    }
    if (isFallBack) {
        return React.createElement("img", { className: "productIcon", src: imageUrl, draggable: false, "aria-hidden": true });
    }
    return React.createElement("object", { draggable: false, data: imageUrl, className: "productIcon", "aria-hidden": true }, noIcon);
};
exports.default = React.memo(ProductIcon);
