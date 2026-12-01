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
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererTourService = exports.PREVENT_ACTION_AFTER_TIMEOUT = exports.HIGHLIGHT_BUILTIN_BORDER_SIZE = exports.DARK_MODE_HIGHLIGHT_BORDER_SPACE = exports.DARK_MODE_HIGHLIGHT_BORDER_SIZE = exports.STEP_INDEX_RESUME_TOUR = void 0;
const React = __importStar(require("react"));
const types_1 = require("../types");
const promises_1 = require("fs/promises");
const osService_1 = require("../../../services/os/osService");
const externalLink_1 = require("../../shared/links/externalLink");
const chokidar_1 = require("chokidar");
const eventHandler_1 = require("../../../services/async/eventHandler");
const userSettings_1 = require("../../../services/configuration/user/userSettings");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
const utils_1 = require("../../../services/utils");
const types_2 = require("../../../services/network/types");
const types_3 = require("../../../services/types");
const types_4 = require("../../../services/configuration/central/types");
const connection_1 = require("../../../services/network/connection");
const logger_1 = require("../../../services/log/logger");
const session_1 = require("../../../session/session");
const wavesData_1 = require("../../../services/configuration/waves/wavesData");
const common_1 = require("../../../services/initialization/behaviours/common");
const tour_1 = require("../tour");
const decorators_1 = require("../../../services/decorators/decorators");
const common_2 = require("../common");
const protocolURL_1 = require("../../../services/protocolURI/protocolURL");
const types_5 = require("../../../services/os/types");
const devicesService_1 = require("../../../services/devices/devicesService");
const types_6 = require("../../../services/devices/types");
const types_7 = require("../../../products/types");
const CATEGORIES_FILENAME = "categories.json";
exports.STEP_INDEX_RESUME_TOUR = -1;
exports.DARK_MODE_HIGHLIGHT_BORDER_SIZE = 2.5;
exports.DARK_MODE_HIGHLIGHT_BORDER_SPACE = 3;
exports.HIGHLIGHT_BUILTIN_BORDER_SIZE = 10;
exports.PREVENT_ACTION_AFTER_TIMEOUT = 1000;
class ElectronRendererTourService {
    constructor(configPath) {
        this.tours = new Map();
        this.categories = [];
        this.isOpen = false;
        this.onTourFilesChange = new eventHandler_1.EventHandler();
        this.onTourStart = new eventHandler_1.EventHandler();
        this.onTourStop = new eventHandler_1.EventHandler();
        this.onTourChangeStep = new eventHandler_1.EventHandler();
        this.onTourClose = new eventHandler_1.EventHandler();
        this.onTourChangeFilter = new eventHandler_1.EventHandler();
        this.configPath = configPath;
        this.onlineStatus = types_2.eOnlineStatus.online;
        this.conditionObserver = null;
        this.drawerActionPhase = types_1.eDrawerActionPhase.eNone;
    }
    async init() {
        await this.loadTours();
        if ((0, utils_1.isDev)()) {
            this.watchSourceFiles();
        }
        try {
            this.onlineStatus = await connection_1.connection.getNetworkStatus();
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::init failed to get network status ${types_3.CentralError.parse(e).message}`);
        }
        protocolURL_1.protocolURL.onOpenProtocolURL.subscribe(this.handleOpenProtocolURL);
        connection_1.connection.onStatusChanged.subscribe(async (connected) => this.onlineStatus = connected);
        session_1.session.onSessionDataChange.subscribe(this.evalConditionOnSync);
        this.preventActionAfter = false;
    }
    async showWelcomeTourIfAppropriate() {
        if (!osService_1.osService.metadata.isAIO && session_1.session.currentlyLoggedIn && this.hasTours()) {
            const welcomeTour = this.categories.at(0)?.tours.at(0)?.name;
            if (welcomeTour && centralSettings_1.centralSettings.tourVersion > userSettings_1.userSettings.tours.welcomeVersion) {
                await (0, utils_1.sleep)(common_1.RENDER_DEBOUNCE_MS);
                this.setCurrentTour(welcomeTour, 0);
                this.onTourClose.subscribe(this.handleTourClose);
            }
        }
    }
    async loadTours() {
        const files = (await (0, promises_1.readdir)(this.configPath)).map(f => osService_1.osService.concatPath(this.configPath, f));
        for (const file of files) {
            if (!file.endsWith(".json")) {
                continue;
            }
            if (file.endsWith(CATEGORIES_FILENAME)) {
                this.categories = await osService_1.osService.readJson(file);
            }
            else {
                const tourName = osService_1.osService.extractName(file)
                    .replace(osService_1.osService.extractExtension(file), "");
                const config = await osService_1.osService.readJson(file);
                this.tours.set(tourName, this.parseTour(tourName, config));
            }
        }
    }
    watchSourceFiles() {
        this.watcher = (0, chokidar_1.watch)(this.configPath, {
            awaitWriteFinish: true,
            interval: 2500
        });
        this.watcher.on("change", async () => {
            this.tours = new Map();
            this.categories = [];
            await this.loadTours();
            this.onTourFilesChange.notify();
        });
    }
    async stop() {
        if (this.watcher) {
            await this.watcher.close();
            this.watcher = null;
        }
    }
    parseTour(name, config) {
        let steps = [];
        let currentView = config.view;
        for (let [i, stepConfig] of config.steps.entries()) {
            let step = {
                selector: stepConfig.selector,
                content: this.getStepContent(stepConfig.content, name, true),
                highlightedSelectors: stepConfig.highlightedSelectors,
                resizeObservables: stepConfig.resizeObservables,
                mutationObservables: stepConfig.mutationObservables,
                styles: this.buildStepStyleObject(config, stepConfig),
                stepInteraction: !!stepConfig.continueIf,
                ...stepConfig.options
            };
            if (stepConfig.action && !stepConfig.skipTransition) {
                step.action = this.createStepAction(stepConfig.action);
            }
            if (stepConfig.actionAfter) {
                step.actionAfter = this.createStepAction(stepConfig.actionAfter, true);
            }
            steps.push(step);
            if (stepConfig.view) {
                currentView = stepConfig.view;
            }
            config.steps[i] = {
                ...stepConfig,
                view: currentView,
                step: step
            };
        }
        return {
            name: name,
            steps: steps,
            config: config
        };
    }
    getStepContent(contentObj, tourName, init) {
        let content;
        if (typeof (contentObj) === "string") {
            content = contentObj;
        }
        else {
            if (init) {
                return "";
            }
            content = contentObj.find(pred => !!this.selectElement(pred.condition.selector) === (pred.condition.type === types_1.eTourStepCondition.presence))?.content || "";
        }
        if (content.includes("[")) {
            let contents = content.match(/(\[.*?\]|[^[]+)/g);
            return () => contents.map((fragment, i) => {
                if (fragment[0] === '[') {
                    let tokens = fragment.slice(1, -1).split('|');
                    let uri = wavesData_1.wavesData.guidedTourContentLink(tokens[0], tourName);
                    return React.createElement(externalLink_1.ExternalLink, { uri: uri, description: tokens[1], key: i });
                }
                else {
                    return fragment;
                }
            });
        }
        else if (content.includes("<")) {
            let fragments = content.match(/(<\/?[a-z]+>|[^<>]+)/g);
            let contents = [];
            let currentTag = "";
            fragments.forEach((fragment, i) => {
                if (fragment[0] === '<') {
                    currentTag = (fragment[1] !== '/') ? fragment.slice(1, -1) : "";
                }
                else {
                    contents.push(currentTag ? React.createElement("span", { key: `frag_${i}`, className: currentTag }, fragment) : fragment);
                }
            });
            return React.createElement(React.Fragment, null, contents);
        }
        else {
            return content;
        }
    }
    setCurrentTour(name, stepIndex) {
        if (this.isTourRelevant(name)) {
            let currentStep = this.currentTour?.currentStep;
            const tour = this.getTourByName(name);
            const prevUnmet = (stepIndex === exports.STEP_INDEX_RESUME_TOUR)
                ? this.getPreviousUnmetStep(tour, currentStep)
                : -1;
            if (prevUnmet >= 0) {
                currentStep = prevUnmet;
            }
            else {
                currentStep = (stepIndex === exports.STEP_INDEX_RESUME_TOUR) ? this.currentTour?.currentStep : stepIndex;
            }
            while (currentStep && currentStep < (this.currentTour?.steps.length ?? 0) &&
                this.shouldStepBeSkipped(this.currentTour?.config?.steps[currentStep])) {
                currentStep++;
            }
            this.currentTour = {
                ...tour,
                currentStep
            };
            if (stepIndex !== exports.STEP_INDEX_RESUME_TOUR) {
                this.drawerActionPhase = types_1.eDrawerActionPhase.eNone;
            }
            this.onTourStart.notify();
        }
        else {
            logger_1.logger.info(`${this.constructor.name}::setCurrentTour with irrelevant tour, name: ${name}`);
        }
    }
    handleOpenProtocolURL(url) {
        if (osService_1.osService.metadata.isAIO) {
            return;
        }
        const key = (0, common_2.getTourKeyFromUrl)(url);
        if (key !== null) {
            this.setCurrentTour(key.tourName, key.stepNo - 1);
        }
    }
    handleNavigation(nextStep, force) {
        const currentStep = this.currentTour?.currentStep ?? 0;
        const prevUnmet = this.getPreviousUnmetStep(this.currentTour, currentStep);
        if (prevUnmet >= 0) {
            nextStep = prevUnmet;
        }
        if (nextStep < 0 || nextStep >= this.currentTour.steps.length) {
            return;
        }
        if (nextStep < currentStep && this.isDrawerActionPerformed()) {
            return;
        }
        nextStep = (nextStep !== exports.STEP_INDEX_RESUME_TOUR) ? nextStep : currentStep;
        const tourConfig = this.currentTour.config;
        const targetStepConfig = tourConfig?.steps[nextStep];
        if (!force && nextStep > currentStep && !this.isNavigationEnabled()) {
            return;
        }
        if (this.handleJump(currentStep, nextStep, force)) {
            return;
        }
        if (this.shouldStepBeSkipped(targetStepConfig)) {
            let goingForward = nextStep - currentStep > 0;
            let skipToStep = nextStep + (goingForward ? 1 : -1);
            this.handleNavigation(skipToStep, force);
            return;
        }
        this.updateStepContentIfNeeded(nextStep, targetStepConfig);
        this.onTourChangeStep.notify(nextStep);
        if (nextStep !== currentStep) {
            this.conditionObserver && this.conditionObserver.disconnect();
            this.observeConditions();
        }
    }
    handleJump(currentStep, nextStep, force) {
        const tourConfig = this.currentTour.config;
        const tourLastStep = (tourConfig?.steps.length ?? 0) - 1;
        const currentStepConfig = tourConfig?.steps[currentStep];
        const jumpToLabel = currentStepConfig.options?.jumpToLabel;
        let toStep = nextStep;
        if (jumpToLabel) {
            while (tourConfig?.steps[toStep].options?.jumpFromLabel !== jumpToLabel && toStep <= tourLastStep) {
                toStep++;
            }
            if (toStep !== nextStep) {
                this.handleNavigation(toStep, force);
                return true;
            }
        }
        return false;
    }
    updateStepContentIfNeeded(stepIndex, targetStepConfig) {
        if (typeof (targetStepConfig.content) === "object" && this.currentTour) {
            this.currentTour.steps[stepIndex].content = this.getStepContent(targetStepConfig.content, this.currentTour.name);
        }
    }
    observeConditions() {
        if (!this.currentTour) {
            return;
        }
        let currentStep = this.currentTour.currentStep ?? -1;
        let { index: spanStartIndex, continueIf: condition } = this.getEffectiveCondition(this.currentTour, currentStep);
        if (spanStartIndex >= 0) {
            this.conditionObserver = new MutationObserver((mutations) => {
                let conditionSelector = (0, common_2.getLastSelectorComponent)(condition);
                for (const mutation of mutations) {
                    mutation.removedNodes.forEach(node => {
                        let element = node;
                        if (element.matches && element.matches(conditionSelector)) {
                            this.handleNavigation(spanStartIndex);
                        }
                    });
                }
            });
            this.conditionObserver.observe(document, { childList: true, subtree: true });
        }
    }
    evalConditionOnSync() {
        let currentStep = this.currentTour?.currentStep;
        setTimeout(() => {
            if (currentStep && this.shouldStepBeSkipped(this.currentTour?.config?.steps[currentStep])) {
                this.handleNavigation(--currentStep);
            }
        }, common_1.RENDER_DEBOUNCE_MS);
    }
    navigate(command) {
        switch (command) {
            case types_1.eTourNavigation.forward:
            case types_1.eTourNavigation.backward:
                const currentStep = tour_1.tourService.currentTour?.currentStep ?? 0;
                this.handleNavigation(currentStep + (command === types_1.eTourNavigation.forward ? 1 : -1));
                break;
            case types_1.eTourNavigation.stop:
                this.onTourStop.notify();
        }
    }
    isNavigationEnabled() {
        if (!this.currentTour) {
            return false;
        }
        const currentStep = this.currentTour?.currentStep ?? 0;
        const tourConfig = this.currentTour.config;
        const continueIf = tourConfig?.steps[currentStep].continueIf;
        const drawerActionPhase = tourConfig?.steps[currentStep].options?.drawerActionPhase;
        if (continueIf && !this.selectElement(continueIf) ||
            drawerActionPhase) {
            return false;
        }
        return true;
    }
    isDrawerActionPerformed() {
        return this.drawerActionPhase === types_1.eDrawerActionPhase.eWarning
            || this.drawerActionPhase === types_1.eDrawerActionPhase.eInProcess
            || this.drawerActionPhase === types_1.eDrawerActionPhase.eComplete;
    }
    getEffectiveCondition(tour, currentStep, beginFrom = 0) {
        const tourConfig = tour.config;
        for (let i = beginFrom; i < currentStep; i++) {
            const continueIf = tourConfig?.steps[i].continueIf;
            if (continueIf) {
                const span = tourConfig?.steps[i].spanContinueIf ?? 0;
                const inRange = (span === "all" || span === "drawerAction" && !this.isDrawerActionPerformed() || span >= currentStep - i);
                if (inRange) {
                    return { index: i, continueIf };
                }
            }
        }
        return { index: -1, continueIf: "" };
    }
    getExpectedContinueCondition() {
        const currentStep = this.currentTour?.currentStep ?? 0;
        return this.currentTour?.config?.steps[currentStep].continueIf || "";
    }
    getPreviousUnmetStep(tour, currentStep) {
        const END_OF_TOUR = -1;
        let beginFrom = 0;
        let unmet = false;
        let index = 0;
        let continueIf;
        while (index !== END_OF_TOUR) {
            ({ index, continueIf } = this.getEffectiveCondition(tour, currentStep, beginFrom));
            unmet = !!continueIf && !this.selectElement(continueIf);
            if (unmet) {
                break;
            }
            beginFrom = index + 1;
        }
        return (unmet) ? index : -1;
    }
    shouldStepBeSkipped(targetStepConfig) {
        if (targetStepConfig.condition) {
            const { type, selector } = targetStepConfig.condition;
            if (type === types_1.eTourStepCondition.presence) {
                return !this.selectElement(selector);
            }
            else if (type == types_1.eTourStepCondition.absence) {
                return !!this.selectElement(selector);
            }
        }
        return false;
    }
    createStepAction(stepAction, actionAfter) {
        let action = stepAction;
        let actionFunc;
        let condition = () => true;
        let preventActionAfter = () => !!actionAfter && this.preventActionAfter;
        if (stepAction.hasOwnProperty("length")) {
            let chain = stepAction;
            if (chain.length >= 1) {
                return () => { this.createStepAction(chain[0])(null); this.createStepAction(chain.slice(1))(null); };
            }
            return () => { };
        }
        if (action.condition) {
            if (action.condition.type === types_1.eTourStepCondition.presence) {
                condition = () => !!this.selectElement(action.condition.selector);
            }
            else if (action.condition.type == types_1.eTourStepCondition.absence) {
                condition = () => !this.selectElement(action.condition.selector);
            }
        }
        switch (action.type) {
            case types_1.eTourStepAction.click:
                actionFunc = () => this.click(action.target, action.applyToAll);
                break;
            case types_1.eTourStepAction.scrollIntoView:
                actionFunc = () => this.scrollIntoView(action.target, action.applyToAll);
                break;
            case types_1.eTourStepAction.scrollToTop:
                actionFunc = () => this.scrollToTop(action.target, action.applyToAll);
                break;
            case types_1.eTourStepAction.setValue:
                actionFunc = () => this.setValue(action.target, action.value, action.applyToAll);
                break;
            case types_1.eTourStepAction.focus:
                actionFunc = () => this.focus(action.target);
                break;
            case types_1.eTourStepAction.blur:
                actionFunc = () => this.blur(action.target, action.applyToAll);
                break;
        }
        return (action.delay)
            ? () => condition() && !preventActionAfter() && setTimeout(actionFunc, action.delay)
            : () => condition() && !preventActionAfter() && actionFunc();
    }
    buildStepStyleObject(config, stepConfig) {
        const styles = config.styles.filter(style => stepConfig.styles?.includes(style.name));
        const positionStyle = { "highlightedArea": {} };
        const mergedStyles = (0, utils_1.mergeAll)(...styles.map(style => style.areas), positionStyle);
        let result = {};
        let posFunc, sizeFunc;
        if (stepConfig.options?.matchElementPosition) {
            posFunc = (pos) => pos + exports.HIGHLIGHT_BUILTIN_BORDER_SIZE;
            sizeFunc = (pos, size, clientSize) => (pos + size > clientSize)
                ? clientSize - exports.HIGHLIGHT_BUILTIN_BORDER_SIZE - exports.DARK_MODE_HIGHLIGHT_BORDER_SIZE * (osService_1.osService.osType === types_5.eOSType.windows ? 2 : 1) - pos
                : size - exports.HIGHLIGHT_BUILTIN_BORDER_SIZE * 2;
            mergedStyles["maskArea"] = {};
            mergedStyles["clickArea"] = {};
        }
        else {
            posFunc = (pos) => (pos < exports.DARK_MODE_HIGHLIGHT_BORDER_SIZE) ? exports.DARK_MODE_HIGHLIGHT_BORDER_SIZE : pos + exports.DARK_MODE_HIGHLIGHT_BORDER_SPACE;
            sizeFunc = (pos, size, clientSize) => (pos + size > clientSize)
                ? clientSize - exports.DARK_MODE_HIGHLIGHT_BORDER_SIZE * 2 - pos
                : size - exports.DARK_MODE_HIGHLIGHT_BORDER_SPACE * 2;
        }
        let fillFunc = (areaName) => (["maskArea", "clickArea"].includes(areaName)) ? undefined : "transparent";
        let displayFunc = (areaName) => (areaName === "highlightedArea") ? "none" : undefined;
        for (const area in mergedStyles) {
            const areaStyles = mergedStyles[area];
            result[area] = (base) => ({
                ...base,
                ...areaStyles,
                ...((area === "highlightedArea" || stepConfig.options?.matchElementPosition && ["clickArea", "maskArea"].includes(area))
                    ? {
                        x: posFunc(base.x),
                        y: posFunc(base.y),
                        width: sizeFunc(base.x, base.width, window.innerWidth),
                        height: sizeFunc(base.y, base.height, window.innerHeight),
                        fill: fillFunc(area),
                        display: displayFunc(area)
                    }
                    : {})
            });
        }
        return result;
    }
    hasTours() {
        const categories = this.getCategories();
        return categories.length > 0 && categories[0].tours.length > 0;
    }
    getCategories() {
        return this.categories;
    }
    getFilteredCategories() {
        return [...this.getCategories()]
            .map(category => ({ ...category, tours: category.tours.filter(entry => this.isCategoryEntryRelevant(entry) && this.isTourRelevant(entry.name)) }))
            .filter(category => category.tours.length > 0);
    }
    isCategoryEntryRelevant(entry) {
        const isExternalDrivePresent = () => devicesService_1.devicesService.physicalDevices.some(device => device.type === types_6.eDeviceType.external);
        switch (entry.condition) {
            case types_1.eTourMenuCondition.eExternalDrive:
                return isExternalDrivePresent();
            case types_1.eTourMenuCondition.eNoExternalDrive:
                return !isExternalDrivePresent();
            default:
                return true;
        }
    }
    isTourRelevant(tourName) {
        const tourConfig = this.getTourByName(tourName).config;
        const subscriptionTier = session_1.session.metadata.subscriptionTier;
        const hasInstalled = () => session_1.session.getProductCollection()
            .some(p => p.isInstalled && !p.isSampleLibrary && (p.availability === types_7.eAvailability.external || p.isApplication));
        let result = true;
        if (tourConfig?.condition) {
            result = tourConfig?.condition.every(condition => {
                switch (condition) {
                    case types_1.eTourCondition.loggedIn:
                        return session_1.session.currentlyLoggedIn;
                    case types_1.eTourCondition.offline:
                        return this.onlineStatus === types_2.eOnlineStatus.noNetwork;
                    case types_1.eTourCondition.newUser:
                        return session_1.session.metadata.newUser;
                    case types_1.eTourCondition.noSubscription:
                        return subscriptionTier === types_4.eSubscriptionTier.none && session_1.session.currentlyLoggedIn;
                    case types_1.eTourCondition.lowTier:
                        return subscriptionTier === types_4.eSubscriptionTier.partial;
                    case types_1.eTourCondition.highTier:
                        return subscriptionTier === types_4.eSubscriptionTier.full;
                    case types_1.eTourCondition.hasNotActivated:
                        return session_1.session.metadata.hasNotActivated;
                    case types_1.eTourCondition.hasActivated:
                        return session_1.session.metadata.hasActivated;
                    case types_1.eTourCondition.hasDisconnected:
                        return session_1.session.metadata.hasDisconnected;
                    case types_1.eTourCondition.hasInstalled:
                        return hasInstalled();
                }
            });
        }
        return result;
    }
    getTourByName(tourName) {
        return this.tours.get(tourName);
    }
    async handleTourClose() {
        if (this.currentTour && userSettings_1.userSettings.tours.welcomeVersion !== centralSettings_1.centralSettings.tourVersion) {
            await userSettings_1.userSettings.update({ tours: { welcomeVersion: centralSettings_1.centralSettings.tourVersion } });
            this.onTourClose.unsubscribe(this.handleTourClose);
        }
    }
    handleDrawerAction(phase) {
        let currentStep = this.currentTour?.currentStep;
        if (currentStep) {
            let stepConfig = this.currentTour?.config?.steps[currentStep];
            if (stepConfig?.options?.drawerActionPhase) {
                if (currentStep >= this.currentTour?.steps.length) {
                    logger_1.logger.error(`${this.constructor.name}::handleDrawerAction no step beyond installation`);
                    return;
                }
                this.drawerActionPhase = phase;
                switch (phase) {
                    case types_1.eDrawerActionPhase.eInProcess:
                        setTimeout(() => this.handleNavigation(++currentStep, true), common_1.RENDER_DEBOUNCE_MS);
                        break;
                    case types_1.eDrawerActionPhase.eWarning:
                        if (this.currentTour?.config?.steps[++currentStep]?.options?.drawerActionPhase === types_1.eDrawerActionPhase.eWarning) {
                            this.handleNavigation(currentStep, true);
                        }
                        break;
                    case types_1.eDrawerActionPhase.eAction:
                        if (this.currentTour?.config?.steps[currentStep]?.options?.drawerActionPhase === types_1.eDrawerActionPhase.eWarning) {
                            this.handleNavigation(--currentStep, true);
                        }
                        break;
                    case types_1.eDrawerActionPhase.eComplete:
                        if (this.currentTour?.config?.steps[currentStep]?.options?.drawerActionPhase === types_1.eDrawerActionPhase.eInProcess) {
                            this.handleNavigation(++currentStep, true);
                        }
                        break;
                }
            }
        }
    }
    stopTour() {
        let currentStep = this.currentTour?.currentStep;
        let currentStepConfig = currentStep && this.currentTour?.config?.steps[currentStep] || null;
        let drawerActionPhase = currentStepConfig?.options?.drawerActionPhase ?? types_1.eDrawerActionPhase.eNone;
        if (currentStepConfig && ![types_1.eDrawerActionPhase.eNone, types_1.eDrawerActionPhase.eAction, types_1.eDrawerActionPhase.eComplete].includes(drawerActionPhase)) {
            do {
                currentStepConfig = this.currentTour?.config?.steps[--currentStep] || null;
            } while (![types_1.eDrawerActionPhase.eAction, types_1.eDrawerActionPhase.eNone].includes(currentStepConfig?.options?.drawerActionPhase));
            this.drawerActionPhase = currentStepConfig?.options?.drawerActionPhase || types_1.eDrawerActionPhase.eNone;
            this.handleNavigation(currentStep, true);
        }
        this.onTourStop.notify();
    }
    reloadFromDisk() {
        this.onTourStop.notify();
        this.currentTour = null;
    }
    getContinueIfMessage() {
        let currentStep = this.currentTour?.currentStep;
        if (currentStep) {
            return this.currentTour?.config?.steps[currentStep].continueIfMessage ?? "";
        }
        else {
            return "";
        }
    }
    isTourComplete() {
        const currentStep = this.currentTour?.currentStep ?? 0;
        const lastStep = (this.currentTour?.steps.length ?? 0) - 1;
        return (currentStep === lastStep || this.drawerActionPhase === types_1.eDrawerActionPhase.eComplete);
    }
    performStepAction(stepAction, preventActionAfter) {
        if (preventActionAfter) {
            this.preventActionAfter = true;
            setTimeout(() => this.preventActionAfter = false, exports.PREVENT_ACTION_AFTER_TIMEOUT);
        }
        this.createStepAction(stepAction)(null);
    }
    selectElement(selector) {
        return document.querySelector(selector);
    }
    selectAllElements(selector) {
        return Array.from(document.querySelectorAll(selector));
    }
    applyAction(selector, action, applyToAll) {
        let targets = applyToAll ? this.selectAllElements(selector) : [this.selectElement(selector)];
        targets.forEach(action);
    }
    click(selector, applyToAll) {
        this.applyAction(selector, elem => elem.click(), applyToAll);
    }
    scrollIntoView(selector, applyToAll) {
        this.applyAction(selector, elem => elem.scrollIntoView(), applyToAll);
    }
    scrollToTop(selector, applyToAll) {
        this.applyAction(selector, elem => elem.scrollTo(0, 0), applyToAll);
    }
    setValue(selector, value, applyToAll) {
        this.applyAction(selector, elem => elem.value = value, applyToAll);
    }
    focus(selector) {
        this.applyAction(selector, elem => elem.focus());
    }
    blur(selector, applyToAll) {
        this.applyAction(selector, elem => elem.blur(), applyToAll);
    }
}
exports.ElectronRendererTourService = ElectronRendererTourService;
__decorate([
    decorators_1.bind
], ElectronRendererTourService.prototype, "handleOpenProtocolURL", null);
__decorate([
    decorators_1.bind
], ElectronRendererTourService.prototype, "evalConditionOnSync", null);
__decorate([
    decorators_1.bind
], ElectronRendererTourService.prototype, "handleTourClose", null);
