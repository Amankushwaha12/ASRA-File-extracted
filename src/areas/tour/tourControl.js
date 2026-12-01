"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const tour_1 = require("@reactour/tour");
const tour_2 = require("./tour");
const types_1 = require("./types");
const common_1 = require("../main/common");
const navigationContext_1 = require("../contexts/navigationContext");
const common_2 = require("../../services/initialization/behaviours/common");
const utils_1 = require("../../services/utils");
const decorators_1 = require("../../services/decorators/decorators");
const keyNames_1 = require("../shared/keyNames");
const common_3 = require("../shared/common");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const SKIP_TRANSITION_TIMEOUT_MS = 150;
const ENTER_DATA_TIMEOUT_MS = 350;
const STEP_ACTION_TIMEOUT_MS = 50;
const SET_VALUE_TRANSITION_ADDED_TIMEOUT_MS = 25;
class TourControl extends react_1.default.Component {
    componentDidMount() {
        tour_2.tourService.onTourStart.subscribe(this.handleOnTourStart);
        tour_2.tourService.onTourStop.subscribe(this.handleOnTourStop);
        tour_2.tourService.onTourChangeStep.subscribe(this.handleOnTourChangeStep);
        tour_2.tourService.onTourFilesChange.subscribe(this.handleOnTourFileChange);
        document.addEventListener("mousedown", this.handlePopoverMouseDown, true);
        document.addEventListener("keydown", this.handlePopoverKeyDown, true);
    }
    componentWillUnmount() {
        tour_2.tourService.onTourStart.unsubscribe(this.handleOnTourStart);
        tour_2.tourService.onTourStop.unsubscribe(this.handleOnTourStop);
        tour_2.tourService.onTourChangeStep.unsubscribe(this.handleOnTourChangeStep);
        tour_2.tourService.onTourFilesChange.unsubscribe(this.handleOnTourFileChange);
        document.removeEventListener("mousedown", this.handlePopoverMouseDown);
        document.removeEventListener("keydown", this.handlePopoverKeyDown);
    }
    getTransitionTimeout(stepConfig) {
        let action = stepConfig.action;
        if (stepConfig.transitionDuration) {
            return stepConfig.transitionDuration;
        }
        else if (action.hasOwnProperty("length")) {
            return SKIP_TRANSITION_TIMEOUT_MS;
        }
        else if (action?.type === types_1.eTourStepAction.click) {
            return SKIP_TRANSITION_TIMEOUT_MS;
        }
        else if (action?.type === types_1.eTourStepAction.setValue) {
            return ENTER_DATA_TIMEOUT_MS;
        }
        else if (action?.type === types_1.eTourStepAction.scrollToTop) {
            return STEP_ACTION_TIMEOUT_MS;
        }
        return 0;
    }
    async handleOnTourStart() {
        const tour = tour_2.tourService.currentTour;
        const currentStep = tour.currentStep;
        const stepConfig = tour.config?.steps[currentStep];
        const action = stepConfig?.action;
        this.props.setSteps?.(tour.steps);
        this.props.setCurrentStep?.(currentStep);
        this.context(common_1.MAIN_VIEWS[stepConfig.view.main], { group: stepConfig.view.group });
        await (0, utils_1.sleep)(common_2.RENDER_DEBOUNCE_MS);
        if (stepConfig?.skipTransition && stepConfig.action) {
            const timeout = this.getTransitionTimeout(stepConfig);
            tour_2.tourService.performStepAction(stepConfig.action, true);
            await (0, utils_1.sleep)(timeout);
            this.props.setIsOpen?.(true);
            if (action.hasOwnProperty("type") && action.type === types_1.eTourStepAction.setValue) {
                await (0, utils_1.sleep)(SET_VALUE_TRANSITION_ADDED_TIMEOUT_MS);
                tour_2.tourService.performStepAction(stepConfig.action);
            }
        }
        else {
            this.props.setIsOpen?.(true);
        }
        this.handleFilterChange(stepConfig, () => {
            this.setState({ ...this.state, navigationEnabled: tour_2.tourService.isNavigationEnabled() });
        });
    }
    handleOnTourStop() {
        this.props.setIsOpen?.(false);
    }
    async handleOnTourChangeStep(stepIndex) {
        const tour = tour_2.tourService.currentTour;
        const stepConfig = tour?.config?.steps[stepIndex];
        this.context(common_1.MAIN_VIEWS[stepConfig.view.main], { group: stepConfig.view.group });
        if (stepIndex !== this.props.currentStep) {
            if (stepConfig?.skipTransition && stepConfig.action) {
                const timeout = this.getTransitionTimeout(stepConfig);
                await (0, utils_1.sleep)(STEP_ACTION_TIMEOUT_MS);
                tour_2.tourService.performStepAction(stepConfig.action);
                await (0, utils_1.sleep)(timeout - STEP_ACTION_TIMEOUT_MS);
                this.props.setCurrentStep?.(stepIndex);
            }
            else {
                this.props.setCurrentStep?.(stepIndex);
            }
            tour_2.tourService.currentTour = { ...tour_2.tourService.currentTour, currentStep: stepIndex };
            await (0, utils_1.sleep)(common_2.RENDER_DEBOUNCE_MS);
            this.handleFilterChange(stepConfig, () => {
                this.setState({ ...this.state, navigationEnabled: tour_2.tourService.isNavigationEnabled() });
            });
        }
    }
    async handleOnTourFileChange() {
        tour_2.tourService.reloadFromDisk();
    }
    handlePopoverMouseDown(e) {
        if (!this.props.isOpen) {
            return;
        }
        const target = e.target;
        if (target.closest('.tour') && !target.closest('.arrow')) {
            e.stopPropagation();
        }
    }
    handlePopoverKeyDown(e) {
        if (!this.props.isOpen) {
            return;
        }
        const navigationKeys = [keyNames_1.keyNames.arrowLeft, keyNames_1.keyNames.arrowRight, keyNames_1.keyNames.escape];
        const currentStep = tour_2.tourService.currentTour?.currentStep ?? 0;
        const steps = tour_2.tourService.currentTour?.steps ?? [];
        if (navigationKeys.includes(e.key)) {
            const navigationEnabled = tour_2.tourService.isNavigationEnabled();
            if (e.key === keyNames_1.keyNames.arrowLeft && currentStep === 0) {
                e.stopPropagation();
            }
            else if (e.key === keyNames_1.keyNames.arrowRight && (currentStep === steps.length - 1 || !navigationEnabled)) {
                e.stopPropagation();
            }
        }
        else {
            e.stopPropagation();
        }
    }
    render() {
        return react_1.default.createElement(react_1.default.Fragment, null);
    }
    handleFilterChange(stepConfig, callback) {
        const filterMajorVersion = stepConfig?.options?.filterMajorVersion;
        const searchPhrase = stepConfig?.options?.searchPhrase;
        let filter;
        let majorVersions;
        if (filterMajorVersion) {
            filter = (0, common_3.GetEmptyProductFilter)();
            switch (filterMajorVersion) {
                case "all":
                case "latest":
                    majorVersions = [centralSettings_1.centralSettings.onlineProducts.at(-1)?.repositoryKey ?? centralSettings_1.centralSettings.maxReleasedVersion];
                    if (filterMajorVersion === "all") {
                        majorVersions = [];
                        filter = {
                            ...filter, showPluginSubscriptions: false, showSoundGridApplications: false, showApplicationSubscriptions: false
                        };
                    }
                    break;
                default:
                    majorVersions = [filterMajorVersion];
            }
            filter = { ...filter, showPlugins: majorVersions };
        }
        if (filter || typeof (searchPhrase) === "string") {
            tour_2.tourService.onTourChangeFilter.notify({ filter, searchPhrase, callback });
        }
        else {
            callback();
        }
    }
}
TourControl.contextType = navigationContext_1.NavigationContext;
__decorate([
    decorators_1.bind
], TourControl.prototype, "handleOnTourStart", null);
__decorate([
    decorators_1.bind
], TourControl.prototype, "handleOnTourStop", null);
__decorate([
    decorators_1.bind
], TourControl.prototype, "handleOnTourChangeStep", null);
__decorate([
    decorators_1.bind
], TourControl.prototype, "handleOnTourFileChange", null);
__decorate([
    decorators_1.bind
], TourControl.prototype, "handlePopoverMouseDown", null);
__decorate([
    decorators_1.bind
], TourControl.prototype, "handlePopoverKeyDown", null);
exports.default = (0, tour_1.withTour)(TourControl);
