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
exports.ImageCarousel = void 0;
const React = __importStar(require("react"));
const classnames_1 = __importDefault(require("classnames"));
const lodash_1 = require("lodash");
const componentDecorators_1 = require("../componentDecorators");
const openExternal_1 = require("../../../services/externalProcess/openExternal");
const common_1 = require("../common");
const keyNames_1 = require("../keyNames");
const buttonWithHover_1 = require("../icons/buttonWithHover");
const themeContext_1 = require("../../contexts/themeContext");
const translation_1 = require("../../../services/translation/translation");
const utils_1 = require("../../../services/utils");
class ImageCarousel extends React.Component {
    constructor(props) {
        super(props);
        this.carouselRef = React.createRef();
        this.anchorRef = React.createRef();
        this.state = {
            currentIndex: 0,
            imageCacheToken: Date.now()
        };
        this.contentID = (0, lodash_1.uniqueId)("content");
    }
    componentDidUpdate(prevProps) {
        if (prevProps.images !== this.props.images) {
            this.setState({ imageCacheToken: Date.now() });
        }
    }
    render() {
        return React.createElement("div", { className: "carousel", ref: this.carouselRef, "aria-roledescription": "carousel", "aria-label": translation_1.translation.IMAGE_CAROUSEL__ARIA },
            this.renderPrev(),
            React.createElement("div", { className: "content", id: this.contentID }, this.renderImages()),
            this.renderNext());
    }
    renderNext() {
        let className = (0, classnames_1.default)("next", "icon", { hidden: this.state.currentIndex + this.props.imagesPerPage >= this.props.images.length });
        let accessibility = {
            label: translation_1.translation.IMAGE_CAROUSEL__NEXT__BUTTON_ARIA,
            ariaControls: this.contentID
        };
        return React.createElement(buttonWithHover_1.ButtonWithHover, { hoverImageUri: "next-hover.svg", imageUri: "next.svg", classes: className, focus: common_1.FOCUSABLE, accessibility: accessibility, onClick: e => this.next(e) });
    }
    renderPrev() {
        let className = (0, classnames_1.default)("prev", "icon", { hidden: this.state.currentIndex <= 0 });
        let accessibility = {
            label: translation_1.translation.IMAGE_CAROUSEL__PREVIOUS__BUTTON_ARIA,
            ariaControls: this.contentID
        };
        return React.createElement(buttonWithHover_1.ButtonWithHover, { hoverImageUri: "prev-hover.svg", imageUri: "prev.svg", classes: className, focus: common_1.FOCUSABLE, accessibility: accessibility, onClick: e => this.prev(e) });
    }
    renderImages() {
        let blanksCount = this.props.imagesPerPage - (this.props.images.length % this.props.imagesPerPage);
        let dummyImages = [];
        for (let i = 0; i < blanksCount; ++i) {
            let className = (0, classnames_1.default)(this.props.imageClassName, "blank");
            dummyImages.push(React.createElement("img", { key: `blank${i}`, src: `../res/images/controls/${this.context}/blank.svg`, className: className }));
        }
        return React.createElement(React.Fragment, null,
            this.props.images.map((bannerInfo, index) => {
                let props = index === this.state.currentIndex ? { ref: this.anchorRef } : {};
                let isVisible = index >= this.state.currentIndex && index < this.state.currentIndex + this.props.imagesPerPage;
                let className = (0, classnames_1.default)(this.props.imageClassName, isVisible ? "in" : "out");
                let id = (0, lodash_1.uniqueId)("image");
                return React.createElement("img", { key: id, id: id, src: this.getImageSource(bannerInfo.image), onClick: e => this.onImageClick(e, bannerInfo.url), tabIndex: isVisible ? common_1.TAB_INDEX_AUTO : common_1.TAB_INDEX_IGNORE, role: "link slide", "aria-label": (0, utils_1.stringFormat)(translation_1.translation.IMAGE_CAROUSEL__IMAGE__ARIA, (index + 1).toString(), (this.props.images.length).toString()), onKeyUp: e => this.onKeyUp(e, bannerInfo.url), className: className, ...props, draggable: false });
            }),
            ...dummyImages);
    }
    getImageSource(uri) {
        if (!uri) {
            return uri;
        }
        let separator = uri.includes("?") ? "&" : "?";
        return `${uri}${separator}t=${this.state.imageCacheToken}`;
    }
    advance(steps) {
        let current = this.anchorRef.current;
        let parent = current?.parentElement;
        let propName = steps > 0 ? "nextElementSibling" : "previousElementSibling";
        if (!current || !parent || !steps) {
            return;
        }
        let elem = current;
        let stepsAbs = Math.abs(steps);
        for (let i = 0; i < stepsAbs; ++i) {
            elem = elem[propName] ?? elem;
        }
        let left = elem?.offsetLeft ?? 0;
        parent.scroll({ left: left, behavior: "smooth" });
        this.setState({ ...this.state, currentIndex: this.state.currentIndex + steps });
    }
    next(_) {
        this.advance(this.props.imagesPerPage);
    }
    prev(_) {
        this.advance(-this.props.imagesPerPage);
    }
    async onImageClick(_, uri) {
        await openExternal_1.openExternal.open(uri);
    }
    async onKeyUp(e, uri) {
        if (e.key === keyNames_1.keyNames.enter || e.key === keyNames_1.keyNames.space) {
            await openExternal_1.openExternal.open(uri);
        }
    }
}
exports.ImageCarousel = ImageCarousel;
ImageCarousel.contextType = themeContext_1.ThemeContext;
__decorate([
    componentDecorators_1.stopEvent
], ImageCarousel.prototype, "next", null);
__decorate([
    componentDecorators_1.stopEvent
], ImageCarousel.prototype, "prev", null);
__decorate([
    componentDecorators_1.stopEvent
], ImageCarousel.prototype, "onImageClick", null);
__decorate([
    componentDecorators_1.stopEvent
], ImageCarousel.prototype, "onKeyUp", null);
