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
exports.WhatsNewCarousel = void 0;
const React = __importStar(require("react"));
const whatsNewItem_1 = require("./whatsNewItem");
const translation_1 = require("../../services/translation/translation");
const buttonWithHover_1 = require("../shared/icons/buttonWithHover");
const common_1 = require("../shared/common");
const componentDecorators_1 = require("../shared/componentDecorators");
const lodash_1 = require("lodash");
const utils_1 = require("../../services/utils");
const session_1 = require("../../session/session");
const decorators_1 = require("../../services/decorators/decorators");
const types_1 = require("../../services/configuration/central/types");
const classnames_1 = __importDefault(require("classnames"));
const RESIZE_DEBOUNCE_MS = 250;
const NAV_CONTROL_TRANSITION_MS = 250;
const CONTENT_SCROLL_TRANSITION_MS = 625;
const VIEW_CLASSNAME = "whatsNewView";
class WhatsNewCarousel extends React.Component {
    constructor(props) {
        super(props);
        this.contentRef = React.createRef();
        this.gridRef = React.createRef();
        this.itemRef = React.createRef();
        this.rootObserver = new MutationObserver(this.rootViewChanged);
        this.state = { currentIndex: 0, contentState: eContentState.start };
        this.contentID = (0, lodash_1.uniqueId)("content");
        this.itemGap = 0;
    }
    componentDidMount() {
        let computedStyle = getComputedStyle(this.gridRef.current);
        let gapValue = computedStyle.getPropertyValue('gap');
        let gapUnits = gapValue.endsWith("rem") ? 10 : 1;
        this.itemGap = parseFloat(gapValue) * gapUnits;
        WhatsNewCarousel.sInstances.push(this);
        this.rootObserver.observe(document.querySelector(".rootView"), { attributes: true });
    }
    componentWillUnmount() {
        let index = WhatsNewCarousel.sInstances.findIndex(other => other === this);
        if (index >= 0) {
            WhatsNewCarousel.sInstances.splice(index, 1);
        }
        this.rootObserver.disconnect();
    }
    render() {
        let itemsPerRow = this.getItemsPerRow();
        let content = this.renderContent(itemsPerRow);
        let className = (0, classnames_1.default)("carousel", this.props.className);
        let renderNav = itemsPerRow > 1;
        return React.createElement(React.Fragment, null,
            React.createElement("h3", { className: "carouselHeading" }, this.props.heading),
            React.createElement("div", { className: className, "aria-roledescription": "carousel" },
                renderNav && this.renderPrev(),
                React.createElement("div", { className: "content", id: this.contentID, ref: this.contentRef },
                    React.createElement("div", { className: "items", ref: this.gridRef }, content)),
                renderNav && this.renderNext(itemsPerRow)));
    }
    renderNext(itemsPerRow) {
        let className = (0, classnames_1.default)("next", "icon", { hidden: this.state.currentIndex + itemsPerRow >= this.props.items.length });
        let accessibility = {
            label: translation_1.translation.WHATS_NEW__NEXT__BUTTON_ARIA,
            ariaControls: this.contentID
        };
        return React.createElement(buttonWithHover_1.ButtonWithHover, { hoverImageUri: "whatsNew/next-hover.svg", imageUri: "whatsNew/next.svg", classes: className, focus: common_1.NON_FOCUSABLE, accessibility: accessibility, onClick: e => this.next(e) });
    }
    renderPrev() {
        let className = (0, classnames_1.default)("prev", "icon", { hidden: this.state.currentIndex <= 0 });
        let accessibility = {
            label: translation_1.translation.WHATS_NEW__PREVIOUS__BUTTON_ARIA,
            ariaControls: this.contentID
        };
        return React.createElement(buttonWithHover_1.ButtonWithHover, { hoverImageUri: "whatsNew/prev-hover.svg", imageUri: "whatsNew/prev.svg", classes: className, focus: common_1.NON_FOCUSABLE, accessibility: accessibility, onClick: e => this.prev(e) });
    }
    renderContent(itemsPerRow) {
        let items = this.props.items.map((info, index) => React.createElement("div", { className: "item", "aria-label": (0, utils_1.stringFormat)(translation_1.translation.WHATS_NEW__ITEM__ARIA, (index + 1).toString(), (this.props.items.length).toString()), ref: (this.state.currentIndex === index) ? this.itemRef : undefined, key: info.itemCode },
            React.createElement(whatsNewItem_1.WhatsNewItem, { info: info, onFocus: () => this.onItemFocus(index) })));
        if (itemsPerRow) {
            let numBlanks = itemsPerRow - items.length % itemsPerRow;
            return items.concat(Array(numBlanks).fill(null).map((v, i) => React.createElement("div", { className: "item blank", key: `blank${i}` })));
        }
        return items;
    }
    rootViewChanged(mutationList) {
        mutationList.forEach((mutation) => {
            switch (mutation.type) {
                case "attributes":
                    let rootView = mutation.target;
                    if (mutation.attributeName === "class" && !mutation.oldValue?.includes(VIEW_CLASSNAME) && rootView.classList.contains(VIEW_CLASSNAME)) {
                        this.setState({ ...this.state });
                    }
            }
        });
    }
    advance(forward) {
        let current = this.itemRef.current;
        let parent = this.contentRef.current;
        let itemsPerRow = this.getItemsPerRow();
        let propName = forward ? "nextElementSibling" : "previousElementSibling";
        if (!current || !parent) {
            return;
        }
        let elem = current;
        for (let i = 0; i < itemsPerRow; ++i) {
            elem = elem[propName] ?? elem;
        }
        let delta = forward ? itemsPerRow : -itemsPerRow;
        let newIndex = Math.max(0, this.state.currentIndex + delta);
        let newContentState;
        if (parent && newIndex < this.props.items.length) {
            let left = elem.offsetLeft ?? 0;
            switch (this.state.contentState) {
                case eContentState.start:
                    newContentState = (newIndex + itemsPerRow >= this.props.items.length) ? eContentState.end : eContentState.middle;
                    this.setState({ ...this.state, currentIndex: newIndex, contentState: newContentState }, () => setTimeout(() => parent.scrollTo({ left, behavior: "smooth" }), NAV_CONTROL_TRANSITION_MS));
                    break;
                case eContentState.middle:
                case eContentState.end:
                    if (forward) {
                        newContentState = (newIndex + itemsPerRow >= this.props.items.length) ? eContentState.end : eContentState.middle;
                    }
                    else {
                        newContentState = (newIndex === 0) ? eContentState.start : eContentState.middle;
                    }
                    if (newContentState === eContentState.start) {
                        parent.scrollTo({ left, behavior: "smooth" });
                        setTimeout(() => this.setState({
                            ...this.state, currentIndex: newIndex, contentState: newContentState
                        }), CONTENT_SCROLL_TRANSITION_MS);
                    }
                    else {
                        this.setState({ ...this.state, currentIndex: newIndex, contentState: newContentState }, () => parent.scrollTo({ left, behavior: "smooth" }));
                    }
                    break;
            }
        }
    }
    next(_) {
        this.advance(true);
    }
    prev(_) {
        this.advance(false);
    }
    getItemsPerRow() {
        let contentBounds = this.contentRef.current?.getBoundingClientRect();
        let itemBounds = this.itemRef.current?.getBoundingClientRect();
        if (itemBounds) {
            let itemWidth = itemBounds.width + this.itemGap;
            if (contentBounds) {
                return Math.floor((contentBounds.width + this.itemGap + 5) / itemWidth);
            }
        }
        return 0;
    }
    fixScrollPosition() {
        let parent = this.contentRef.current;
        let current = this.itemRef.current;
        current && parent && parent.scrollTo({ left: current.offsetLeft, behavior: 'instant' });
    }
    onResize() {
        this.setState({ ...this.state });
    }
    static getTierNameMapData() {
        let sbsProducts = session_1.session.getSubscriptionProducts();
        return Object.values(types_1.eSubscriptionTier)
            .filter(k => !Number.isNaN(k))
            .map(tier => [tier, sbsProducts.find(sp => sp.sbsTierType === tier)?.name ?? ""]);
    }
    static get sTierNames() {
        return this._sTierNames ?? new Map(this.getTierNameMapData());
    }
    onItemFocus(newIndex) {
        if (newIndex >= this.state.currentIndex + this.getItemsPerRow()) {
            this.advance(true);
        }
        else if (newIndex < this.state.currentIndex) {
            this.advance(false);
        }
    }
}
exports.WhatsNewCarousel = WhatsNewCarousel;
WhatsNewCarousel.sInstances = [];
(() => {
    window.addEventListener("resize", (0, lodash_1.debounce)(() => WhatsNewCarousel.sInstances.forEach(instance => instance.onResize()), RESIZE_DEBOUNCE_MS));
    window.addEventListener("resize", () => WhatsNewCarousel.sInstances.forEach(instance => instance.fixScrollPosition()));
})();
__decorate([
    decorators_1.bind
], WhatsNewCarousel.prototype, "rootViewChanged", null);
__decorate([
    componentDecorators_1.stopEvent
], WhatsNewCarousel.prototype, "next", null);
__decorate([
    componentDecorators_1.stopEvent
], WhatsNewCarousel.prototype, "prev", null);
var eContentState;
(function (eContentState) {
    eContentState[eContentState["start"] = 0] = "start";
    eContentState[eContentState["middle"] = 1] = "middle";
    eContentState[eContentState["end"] = 2] = "end";
})(eContentState || (eContentState = {}));
