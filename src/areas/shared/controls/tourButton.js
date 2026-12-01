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
exports.TourButton = void 0;
const React = __importStar(require("react"));
const tour_1 = require("../../tour/tour");
const navigationContext_1 = require("../../contexts/navigationContext");
const translation_1 = require("../../../services/translation/translation");
const electronRendererTourService_1 = require("../../tour/behaviours/electronRendererTourService");
const dropDownMenu_1 = require("./dropDownMenu");
const decorators_1 = require("../../../services/decorators/decorators");
const utils_1 = require("../../../services/utils");
const types_1 = require("../../tour/types");
const eventHandler_1 = require("../../../services/async/eventHandler");
const devicesService_1 = require("../../../services/devices/devicesService");
const themedImageIcon_1 = __importDefault(require("../icons/themedImageIcon"));
class TourButton extends React.Component {
    constructor(props) {
        super(props);
        this.onOpenClick = new eventHandler_1.EventHandler();
        this.state = {
            showResume: false
        };
    }
    async componentDidMount() {
        tour_1.tourService.onTourClose.subscribe(this.handleTourClose);
        if ((0, utils_1.isDev)()) {
            tour_1.tourService.onTourFilesChange.subscribe(this.handleTourFilesChange);
        }
        devicesService_1.devicesService.onPhysicalDevicesChanged.subscribe(this.refreshMenu);
        this.onOpenClick.subscribe(this.handleMenuOpen);
    }
    componentWillUnmount() {
        tour_1.tourService.onTourClose.unsubscribe(this.handleTourClose);
        tour_1.tourService.onTourFilesChange.unsubscribe(this.handleTourFilesChange);
        devicesService_1.devicesService.onPhysicalDevicesChanged.unsubscribe(this.refreshMenu);
        this.onOpenClick.unsubscribe(this.handleMenuOpen);
    }
    startTour(tourName, stepIndex) {
        tour_1.tourService.setCurrentTour(tourName, stepIndex);
    }
    resumeTour() {
        this.startTour(tour_1.tourService.currentTour.name, electronRendererTourService_1.STEP_INDEX_RESUME_TOUR);
    }
    async handleTourClose() {
        const tour = tour_1.tourService.currentTour;
        const showResume = tour && tour.currentStep !== tour.steps.length - 1;
        this.setState({ ...this.state, showResume: showResume });
    }
    async handleTourFilesChange() {
        this.forceUpdate();
    }
    handleMenuOpen() {
        let currentStep = tour_1.tourService.currentTour?.currentStep;
        if (currentStep && tour_1.tourService.currentTour?.config?.steps[currentStep].options?.closeOnTourMenuOpen) {
            tour_1.tourService.navigate(types_1.eTourNavigation.stop);
        }
    }
    generateMenuItems() {
        const categories = tour_1.tourService.getFilteredCategories();
        const generateCategoryItems = (category) => category.tours.map((tour) => ({
            caption: tour.caption,
            onClick: () => this.startTour(tour.name, 0),
            accessibility: { role: "button", label: tour.caption },
            className: tour.separator ? "separator" : "",
            iconType: dropDownMenu_1.eDropdownMenuItemIcon.none
        }));
        let result = categories.flatMap((category) => {
            const items = generateCategoryItems(category);
            if (category.collapsible) {
                return [{
                        caption: category.caption,
                        accessibility: { role: "button", label: category.caption },
                        className: "category separator",
                        iconType: dropDownMenu_1.eDropdownMenuItemIcon.none,
                        subItems: items
                    }];
            }
            else {
                return items;
            }
        });
        if (this.state.showResume && categories.some(category => category.tours.some(tour => tour.name === tour_1.tourService.currentTour?.name))) {
            result.unshift({
                caption: translation_1.translation.TOUR__RESUME,
                onClick: () => this.resumeTour(),
                accessibility: { role: "button", label: translation_1.translation.TOUR__RESUME },
                className: "resume",
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.none
            });
        }
        return result;
    }
    render() {
        const icon = React.createElement(themedImageIcon_1.default, { basePath: "controls", filename: "tour.svg", className: "tourIcon" });
        return React.createElement(dropDownMenu_1.DropDownMenu, { caption: icon, className: "tourButton", openCloseTourID: "tourButton", accessibility: { label: translation_1.translation.GENERAL__GUIDED_TOURS_ACCESSIBILITY }, emphasizeTrigger: true, items: this.generateMenuItems(), onOpenClick: this.onOpenClick });
    }
    refreshMenu() {
        this.setState({ ...this.state });
    }
}
exports.TourButton = TourButton;
TourButton.contextType = navigationContext_1.NavigationContext;
__decorate([
    decorators_1.bind
], TourButton.prototype, "handleTourClose", null);
__decorate([
    decorators_1.bind
], TourButton.prototype, "handleTourFilesChange", null);
__decorate([
    decorators_1.bind
], TourButton.prototype, "handleMenuOpen", null);
__decorate([
    decorators_1.bind
], TourButton.prototype, "refreshMenu", null);
