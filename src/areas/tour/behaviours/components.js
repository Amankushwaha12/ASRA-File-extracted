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
exports.tourPopoverPosition = exports.tourStyles = exports.Close = exports.Arrow = exports.Content = exports.Navigation = void 0;
const React = __importStar(require("react"));
const tour_1 = require("@reactour/tour");
const tour_2 = require("../tour");
const types_1 = require("../types");
const translation_1 = require("../../../services/translation/translation");
const core_1 = require("@react-hooks-library/core");
const common_1 = require("../common");
const common_2 = require("../../../services/initialization/behaviours/common");
const simpleDialogButton_1 = require("../../dialogs/simpleDialogButton");
const closeIcon_1 = __importDefault(require("../../shared/icons/closeIcon"));
const progressBar_1 = __importDefault(require("../../shared/controls/progressBar"));
const classnames_1 = __importDefault(require("classnames"));
function Navigation({ steps, currentStep }) {
    const lastStep = steps.length - 1;
    const isComplete = tour_2.tourService.isTourComplete();
    const showPrevious = currentStep > 0;
    const showNext = currentStep < lastStep && !isComplete;
    const progress = isComplete ? 100 : Math.round(currentStep / lastStep * 100);
    return React.createElement("div", { className: "navigation" },
        showPrevious && React.createElement("button", { className: "navButton", "aria-label": translation_1.translation.TOUR__PREVIOUS_STEP, onClick: () => tour_2.tourService.handleNavigation(currentStep - 1), onMouseDown: (e) => e.stopPropagation() },
            React.createElement(Arrow, null)),
        (progress < 100)
            ? React.createElement(progressBar_1.default, { percentage: progress, noEye: true })
            : React.createElement(simpleDialogButton_1.SimpleDialogButton, { caption: translation_1.translation.TOUR__FINISHED, className: "actionButton", onClick: () => tour_2.tourService.stopTour() }),
        showNext && React.createElement("button", { className: "navButton", "aria-label": translation_1.translation.TOUR__NEXT_STEP, onClick: () => tour_2.tourService.handleNavigation(currentStep + 1), onMouseDown: (e) => e.stopPropagation() },
            React.createElement(Arrow, { inverted: true })));
}
exports.Navigation = Navigation;
function Content({ content, setCurrentStep, currentStep }) {
    const stepConfig = tour_2.tourService.currentTour?.config?.steps[currentStep];
    const className = (0, classnames_1.default)("content", { "emphasized": stepConfig?.emphasized }, { "noMaskBorders": stepConfig?.options?.noMaskBorders }, { "optimizeDrawer": stepConfig?.options?.optimizeDrawer }, { "noTourOptimizations": stepConfig?.options?.disableOptimizations }, { "inProcess": stepConfig?.options?.drawerActionPhase === types_1.eDrawerActionPhase.eInProcess });
    if (stepConfig?.options?.optimizeDrawer === "timeout") {
        setTimeout(() => document.querySelector(".optimizeDrawer")?.classList.remove("optimizeDrawer"), common_2.RENDER_DEBOUNCE_MS);
    }
    return React.createElement("div", { className: className },
        React.createElement(tour_1.components.Content, { content: content, setCurrentStep: setCurrentStep, currentStep: currentStep }));
}
exports.Content = Content;
function Arrow({ inverted }) {
    let [navigationEnabled, setNavigationEnabled] = React.useState(!inverted || tour_2.tourService.isNavigationEnabled());
    let stepNo = (tour_2.tourService.currentTour?.currentStep ?? 0) + 1;
    let visible = (!inverted && stepNo !== 1) || (inverted && stepNo !== tour_2.tourService.currentTour?.steps.length);
    let disabled = inverted && !navigationEnabled ||
        !inverted && tour_2.tourService.isDrawerActionPerformed();
    let hidden = disabled && tour_2.tourService.isDrawerActionPerformed();
    let continueCondition = (0, common_1.getLastSelectorComponent)(tour_2.tourService.getExpectedContinueCondition());
    let cssClasses = (0, classnames_1.default)('arrow', { disabled }, { hidden });
    if (inverted && navigationEnabled !== tour_2.tourService.isNavigationEnabled()) {
        setNavigationEnabled(tour_2.tourService.isNavigationEnabled());
    }
    (0, core_1.useMutationObserver)(document, (mutations) => {
        if (continueCondition) {
            let stateSet = false;
            for (const mutation of mutations) {
                let target = mutation.target;
                if (target.matches && target.matches(continueCondition)) {
                    setNavigationEnabled(true);
                    stateSet = true;
                }
                for (const node of mutation.addedNodes) {
                    let element = node;
                    if (element.matches && element.matches(continueCondition)) {
                        setNavigationEnabled(true);
                        stateSet = true;
                        break;
                    }
                }
                for (const node of mutation.removedNodes) {
                    let element = node;
                    if (element.matches && element.matches(continueCondition)) {
                        setNavigationEnabled(false);
                        stateSet = true;
                        break;
                    }
                }
                if (stateSet) {
                    break;
                }
            }
            if (!stateSet) {
                setNavigationEnabled(false);
            }
        }
    }, { childList: true, subtree: true, attributes: true });
    if (visible) {
        return React.createElement("span", { className: cssClasses, title: disabled ? tour_2.tourService.getContinueIfMessage() : "" },
            React.createElement(tour_1.components.Arrow, { disabled: disabled, inverted: inverted, styles: arrowStyles() }));
    }
    else {
        return React.createElement(React.Fragment, null);
    }
}
exports.Arrow = Arrow;
function Close({ onClick }) {
    const isLastStep = tour_2.tourService.isTourComplete();
    return React.createElement("div", { className: "close" }, !isLastStep && React.createElement(closeIcon_1.default, { onClick: onClick }));
}
exports.Close = Close;
exports.tourStyles = {
    highlightedArea: (base) => ({
        ...base,
        fill: undefined,
        display: undefined
    }),
    popover: (base) => ({
        ...base,
        padding: undefined,
        color: undefined,
        backgroundColor: undefined
    })
};
const arrowStyles = () => ({
    arrow: (base) => ({
        ...base,
        color: undefined
    })
});
function tourPopoverPosition(positionProps) {
    const deltaX = 10;
    const currentStep = tour_2.tourService.currentTour?.currentStep ?? 0;
    const stepConfig = tour_2.tourService.currentTour?.config?.steps[currentStep];
    let x = 0;
    let y = 0;
    if (stepConfig?.position?.centerOnEdge) {
        switch (stepConfig?.position?.type) {
            case types_1.eTourStepPositionType.top:
            case types_1.eTourStepPositionType.bottom:
                x = (positionProps.right - positionProps.left - positionProps.width) / 2 + positionProps.left;
                break;
            case types_1.eTourStepPositionType.left:
                x = positionProps.left - positionProps.width - deltaX;
                break;
            case types_1.eTourStepPositionType.right:
                x = positionProps.right + deltaX;
                break;
        }
        switch (stepConfig?.position?.type) {
            case types_1.eTourStepPositionType.left:
            case types_1.eTourStepPositionType.right:
                y = (positionProps.bottom - positionProps.top - positionProps.height) / 2 + positionProps.top;
                break;
            case types_1.eTourStepPositionType.top:
                y = positionProps.top - positionProps.height - deltaX;
                break;
            case types_1.eTourStepPositionType.bottom:
                y = positionProps.bottom + deltaX;
                break;
        }
        return [x, y];
    }
    else {
        return stepConfig?.position?.type ?? types_1.eTourStepPositionType.bottom;
    }
}
exports.tourPopoverPosition = tourPopoverPosition;
