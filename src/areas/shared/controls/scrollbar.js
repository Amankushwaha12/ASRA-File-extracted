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
const react_1 = require("react");
const dropDownMenu_1 = require("./dropDownMenu");
const tour_1 = require("../../tour/tour");
const ScrollBar = require("react-perfect-scrollbar");
const MIN_SCROLLBAR_HEIGHT_IN_PIXELS = 20;
const Scrollbar = React.forwardRef((props, ref) => {
    const [containerEl, setContainerEl] = (0, react_1.useState)({});
    const [scrollY, setScrollY] = (0, react_1.useState)(0);
    let options = { suppressScrollX: !props.verticalScroll, minScrollbarLength: MIN_SCROLLBAR_HEIGHT_IN_PIXELS };
    (0, react_1.useEffect)(() => {
        if (containerEl && containerEl instanceof HTMLElement) {
            const handleWheel = (event) => {
                const tourOpen = tour_1.tourService.isOpen;
                const target = event.target;
                if (tourOpen && containerEl && target.closest(`.${dropDownMenu_1.DropDownMenu.className}`) !== null) {
                    containerEl.scrollTo(containerEl.scrollLeft, scrollY);
                }
                else {
                    setScrollY(containerEl.scrollTop);
                }
            };
            containerEl.addEventListener('wheel', handleWheel);
            containerEl.addEventListener("scroll", dropDownMenu_1.DropDownMenu.closeAll);
            return () => {
                containerEl.removeEventListener('wheel', handleWheel);
            };
        }
    }, [containerEl]);
    return React.createElement(ScrollBar, { containerRef: (el) => setContainerEl(el), ref: ref, options: options }, props.children);
});
exports.default = Scrollbar;
