"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tourService = void 0;
class TourService {
    init(behaviour) {
        this.behaviour = behaviour;
        this.behaviour.init();
    }
    get isOpen() {
        return this.behaviour.isOpen;
    }
    set isOpen(value) {
        this.behaviour.isOpen = value;
    }
    showWelcomeTourIfAppropriate() {
        this.behaviour.showWelcomeTourIfAppropriate();
    }
    get onTourFilesChange() {
        return this.behaviour.onTourFilesChange;
    }
    get onTourStart() {
        return this.behaviour.onTourStart;
    }
    get onTourStop() {
        return this.behaviour.onTourStop;
    }
    get onTourChangeStep() {
        return this.behaviour.onTourChangeStep;
    }
    get onTourClose() {
        return this.behaviour.onTourClose;
    }
    get onTourChangeFilter() {
        return this.behaviour.onTourChangeFilter;
    }
    hasTours() {
        return this.behaviour.hasTours();
    }
    setCurrentTour(name, stepIndex) {
        return this.behaviour.setCurrentTour(name, stepIndex);
    }
    get currentTour() {
        return this.behaviour.currentTour;
    }
    set currentTour(tour) {
        this.behaviour.currentTour = tour;
    }
    getCategories() {
        return this.behaviour.getCategories();
    }
    getFilteredCategories() {
        return this.behaviour.getFilteredCategories();
    }
    getTourByName(tourName) {
        return this.behaviour.getTourByName(tourName);
    }
    handleNavigation(nextStep) {
        return this.behaviour.handleNavigation(nextStep);
    }
    navigate(command) {
        return this.behaviour.navigate(command);
    }
    getExpectedContinueCondition() {
        return this.behaviour.getExpectedContinueCondition();
    }
    isNavigationEnabled() {
        return this.behaviour.isNavigationEnabled();
    }
    isDrawerActionPerformed() {
        return this.behaviour.isDrawerActionPerformed();
    }
    handleDrawerAction(phase) {
        return this.behaviour.handleDrawerAction(phase);
    }
    stopTour() {
        return this.behaviour.stopTour();
    }
    reloadFromDisk() {
        return this.behaviour.reloadFromDisk();
    }
    getContinueIfMessage() {
        return this.behaviour.getContinueIfMessage();
    }
    isTourComplete() {
        return this.behaviour.isTourComplete();
    }
    performStepAction(stepAction, preventActionAfter) {
        return this.behaviour.performStepAction(stepAction, preventActionAfter);
    }
}
exports.tourService = new TourService();
