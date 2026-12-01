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
exports.Application = void 0;
const React = __importStar(require("react"));
const tour_1 = require("@reactour/tour");
const logger_1 = require("../../services/log/logger");
const session_1 = require("../../session/session");
const types_1 = require("./types");
const connection_1 = require("../../services/network/connection");
const support_1 = require("../support/support");
const settings_1 = require("../settings/settings");
const onlineStatusContext_1 = require("../contexts/onlineStatusContext");
const common_1 = require("../../session/common");
const devices_1 = require("../licenses/devices");
const navigationContext_1 = require("../contexts/navigationContext");
const offline_1 = require("../products/offline/offline");
const types_2 = require("../../services/network/types");
const componentDecorators_1 = require("../shared/componentDecorators");
const common_2 = require("../../services/offlineInstaller/common");
const fileAssociation_1 = require("../../services/fileAssociation/fileAssociation");
const offlineInstallerService_1 = require("../../services/offlineInstaller/offlineInstallerService");
const onlineProducts_1 = require("../products/online/onlineProducts");
const types_3 = require("../../services/types");
const common_3 = require("./common");
const types_4 = require("../../services/theme/types");
const themeContext_1 = require("../contexts/themeContext");
const themeService_1 = require("../../services/theme/themeService");
const appInformationService_1 = require("../../services/appInformation/appInformationService");
const dialogService_1 = require("../../services/dialog/dialogService");
const protocolURL_1 = require("../../services/protocolURI/protocolURL");
const subscriptionView_1 = require("../subscription/subscriptionView");
const osService_1 = require("../../services/os/osService");
const eventHandler_1 = require("../../services/async/eventHandler");
const tour_2 = require("../tour/tour");
const components_1 = require("../tour/behaviours/components");
const keyNames_1 = require("../shared/keyNames");
const studioVerse_1 = require("../studioVerse/studioVerse");
const types_5 = require("../tour/types");
const dialogView_1 = require("../../services/dialog/components/dialogView");
const decorators_1 = require("../../services/decorators/decorators");
const sessionContext_1 = require("../contexts/sessionContext");
const types_6 = require("../../services/analytics/types");
const whatsNew_1 = require("../whatsNew/whatsNew");
const navigationBarItem_1 = require("./navigation/navigationBarItem");
const autoupdate_1 = require("../../services/autoupdate/autoupdate");
const illugen_1 = require("../illugen/illugen");
const common_4 = require("../../services/initialization/behaviours/common");
const translation_1 = require("../../services/translation/translation");
const onlineMastering_1 = require("../onlineMastering/onlineMastering");
const navigationBar_1 = __importDefault(require("./navigation/navigationBar"));
const eagerLoader_1 = __importDefault(require("../shared/icons/eagerLoader"));
const processStatus_1 = __importDefault(require("./processStatus"));
const tourControl_1 = __importDefault(require("../tour/tourControl"));
class Application extends React.Component {
    constructor(props) {
        super(props);
        this.unhandledExceptionCount = 0;
        this.sessionDataChangedListenerID = 0;
        this.connectionStatusChangedListenerID = 0;
        this.selectedInstallerChangedListenerID = 0;
        this.themeChangedListenerID = 0;
        this.onOpenProtocolURLListenerID = 0;
        this.lastNavigationUrl = null;
        this.suspendTransitions = false;
        this.dialogView = null;
        let activeView = common_3.MAIN_VIEWS[props.initResult.defaultViewType];
        this.state = {
            activeView: activeView,
            onlineStatus: types_2.eOnlineStatus.online,
            sessionData: { ...common_1.EMPTY_SESSION_DATA },
            omniSearchText: "",
            openedViews: new Set([activeView.key]),
            theme: types_4.eThemeCategory.light,
            rendererFocusTrap: true,
            externalRequestMode: types_1.eExternalRequestMode.none,
            outdatedVersion: false
        };
        this.onApplyNavigationParams = new eventHandler_1.EventHandler();
        this.onSessionContextChange = new eventHandler_1.EventHandler();
        this.sessionContextData = new sessionContext_1.SessionContextData(this.onSessionContextChange);
        this.onUpdatesAvailable = new eventHandler_1.EventHandler();
    }
    async componentDidMount() {
        this.sessionDataChangedListenerID = session_1.session.onSessionDataChange.subscribe(sessionData => this.onSessionDataChanged(sessionData));
        this.selectedInstallerChangedListenerID = offlineInstallerService_1.offlineInstallerService.onSelectOfflineInstaller.subscribe(oli => this.onOfflineInstallerSelected(oli));
        this.connectionStatusChangedListenerID = connection_1.connection.onStatusChanged.subscribe(async (connected) => {
            await this.restoreSessionIfNeeded(connected);
            this.setState({ ...this.state, onlineStatus: connected });
        });
        this.themeChangedListenerID = themeService_1.themeService.onChange.subscribe(newTheme => this.setState({ ...this.state, theme: newTheme }));
        this.onOpenProtocolURLListenerID = protocolURL_1.protocolURL.onOpenProtocolURL.subscribe(url => this.onOpenProtocolURL(url));
        session_1.session.onExternalInstallationRequest.subscribe(this.onExternalInstallationRequest);
        session_1.session.onExternalActivationRequest.subscribe(this.onExternalActivationRequest);
        dialogService_1.dialogService.onOpen.subscribe(this.onOpenDialog);
        this.onSessionContextChange.subscribe(this.handleSessionContextChange);
        tour_2.tourService.onTourChangeFilter.subscribe(this.onTourFilterChange);
        let onlineStatus = this.state.onlineStatus;
        let theme = await themeService_1.themeService.current();
        let rendererFocusTrap = dialogService_1.dialogService.hasOpenedDialog();
        let checkUpdateResult = await autoupdate_1.autoUpdate.checkForUpdate({ autoDownload: false });
        let outdatedVersion = checkUpdateResult.success && checkUpdateResult.updateAvailable;
        let activeView = this.state.activeView;
        try {
            onlineStatus = await connection_1.connection.getNetworkStatus();
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::componentDidMount failed to get network status ${types_3.CentralError.parse(e).message}`);
        }
        if (this.state.onlineStatus !== onlineStatus) {
            logger_1.logger.verbose(`${this.constructor.name}::componentDidMount online status changed`);
            onlineStatus = types_2.eOnlineStatus.noNetwork;
        }
        if (this.props.initResult.selectedProductNames.length > 0) {
            this.onApplyNavigationParams.notify({
                view: this.state.activeView.key,
                params: {
                    productCodes: this.props.initResult.selectedProductNames
                }
            });
        }
        if (this.state.activeView.inactiveWhenOutdated && outdatedVersion) {
            activeView = common_3.MAIN_VIEWS.licenses;
        }
        this.setState({
            ...this.state, onlineStatus, theme, rendererFocusTrap, activeView, outdatedVersion
        }, this.props.onFirstRender);
    }
    componentWillUnmount() {
        this.sessionDataChangedListenerID && session_1.session.onSessionDataChange.unsubscribeByID(this.sessionDataChangedListenerID);
        this.selectedInstallerChangedListenerID && offlineInstallerService_1.offlineInstallerService.onSelectOfflineInstaller.unsubscribeByID(this.selectedInstallerChangedListenerID);
        this.connectionStatusChangedListenerID && connection_1.connection.onStatusChanged.unsubscribeByID(this.connectionStatusChangedListenerID);
        this.themeChangedListenerID && themeService_1.themeService.onChange.unsubscribeByID(this.themeChangedListenerID);
        this.onOpenProtocolURLListenerID && protocolURL_1.protocolURL.onOpenProtocolURL.unsubscribeByID(this.onOpenProtocolURLListenerID);
        session_1.session.onExternalInstallationRequest.unsubscribe(this.onExternalInstallationRequest);
        session_1.session.onExternalActivationRequest.unsubscribe(this.onExternalActivationRequest);
        dialogService_1.dialogService.onOpen.unsubscribe(this.onOpenDialog);
        this.onSessionContextChange.unsubscribe(this.handleSessionContextChange);
        tour_2.tourService.onTourChangeFilter.unsubscribe(this.onTourFilterChange);
    }
    componentDidCatch(error, errorInfo) {
        logger_1.logger.error(`${this.constructor.name}::componentDidCatch has caught an error`, types_3.CentralError.parse(error), errorInfo);
        this.unhandledExceptionCount++;
        this.setState({});
    }
    async restoreSessionIfNeeded(newOnlineStatus) {
        if (this.state.onlineStatus === types_2.eOnlineStatus.noNetwork && newOnlineStatus !== this.state.onlineStatus && session_1.session.currentUserGuid === common_1.EMPTY_SESSION_DATA.userGuid) {
            await session_1.session.loadStoredSessionData();
            await session_1.session.restoreSession(true, false);
        }
    }
    render() {
        let mainClasses = `application ${this.state.onlineStatus ? "online" : "offline"} ${this.state.sessionData.loggedIn ? "loggedIn" : "notLoggedIn"} ${types_4.eThemeCategory[this.state.theme]}`;
        let activeViewKey = this.state.activeView.key;
        let viewClassName = (0, common_3.getViewClassName)(this.state.activeView);
        let tourSteps = tour_2.tourService.currentTour?.steps;
        let isAio = osService_1.osService.metadata.isAIO;
        return React.createElement("div", { className: mainClasses, role: "application", "aria-label": appInformationService_1.appInformationService.name },
            this.state.rendererFocusTrap &&
                React.createElement("button", { className: "screenReaderOnly", "aria-hidden": true, autoFocus: true, onBlur: () => this.removeFocusTrap() }),
            React.createElement(themeContext_1.ThemeContext.Provider, { value: this.state.theme },
                React.createElement(dialogView_1.DialogView, { ref: (c) => this.dialogView = c }),
                React.createElement(React.StrictMode, null,
                    React.createElement(eagerLoader_1.default, null),
                    React.createElement(onlineStatusContext_1.OnlineStatusContext.Provider, { value: this.state.onlineStatus },
                        React.createElement(tour_1.TourProvider, { className: "tour", styles: components_1.tourStyles, steps: tourSteps ?? [], defaultOpen: !!tourSteps, inViewThreshold: -100000, maskId: "tourMask", maskClassName: "tourOverlay", highlightedMaskClassName: "tourHighlight", position: components_1.tourPopoverPosition, showBadge: false, components: { Arrow: components_1.Arrow, Close: components_1.Close, Content: components_1.Content, Navigation: components_1.Navigation }, beforeClose: () => this.beforeTourClose(), afterOpen: () => this.afterTourOpen(), keyboardHandler: (e) => this.handleTourKeyEvent(e.key) },
                            React.createElement(navigationBar_1.default, { activeView: this.state.activeView, onClick: av => this.onActiveViewChanged(av), externalRequestMode: this.state.externalRequestMode, outdatedVersion: this.state.outdatedVersion }),
                            React.createElement(navigationContext_1.NavigationContext.Provider, { value: (v, p) => this.onActiveViewChanged(v, p) },
                                React.createElement(tourControl_1.default, { mainView: this.state.activeView }),
                                React.createElement(sessionContext_1.SessionContext.Provider, { value: this.sessionContextData },
                                    React.createElement("div", { className: `rootView ${viewClassName}`, "data-tour-id": viewClassName, onDrop: e => this.onDrop(e), onDragOver: e => this.onDragOver(e) },
                                        !isAio && React.createElement(subscriptionView_1.SubscriptionView, null),
                                        React.createElement(onlineProducts_1.OnlineProducts, { freeText: this.state.omniSearchText, onFreeTextChanged: val => this.onOmniTextChanged(val), isActive: activeViewKey === types_1.eMainViewType.products, onApplyNavigationParams: this.onApplyNavigationParams, onUpdatesAvailable: this.onUpdatesAvailable }),
                                        !isAio && this.shouldRenderView(types_1.eMainViewType.illugen) && React.createElement(illugen_1.Illugen, null),
                                        !isAio && this.shouldRenderView(types_1.eMainViewType.onlineMastering) && React.createElement(onlineMastering_1.OnlineMastering, null),
                                        !isAio && this.shouldRenderView(types_1.eMainViewType.studioVerse) && React.createElement(studioVerse_1.StudioVerse, { externalRequestMode: this.state.externalRequestMode }),
                                        React.createElement(offline_1.Offline, { freeText: this.state.omniSearchText, onFreeTextChanged: val => this.onOmniTextChanged(val), isActive: activeViewKey === types_1.eMainViewType.offline, outdatedVersion: this.state.outdatedVersion }),
                                        React.createElement(devices_1.Devices, { freeText: this.state.omniSearchText, onFreeTextChanged: val => this.onOmniTextChanged(val), isActive: activeViewKey === types_1.eMainViewType.licenses, onApplyNavigationParams: this.onApplyNavigationParams, onUpdatesAvailableClick: this.handleUpdateButtonClick }),
                                        this.shouldRenderView(types_1.eMainViewType.support) && React.createElement(support_1.Support, null),
                                        !isAio && this.shouldRenderView(types_1.eMainViewType.whatsNew) && React.createElement(whatsNew_1.WhatsNew, null),
                                        React.createElement(settings_1.Settings, { refreshUI: () => this.refreshUI(), outdatedVersion: this.state.outdatedVersion })))))),
                    React.createElement(processStatus_1.default, null))));
    }
    shouldRenderView(viewType) {
        return this.state.openedViews.has(viewType);
    }
    navigateIfNeeded(action) {
        if (this.state.activeView.key === action.key) {
            return;
        }
        let newState = { ...this.state, omniSearchText: "", activeView: action };
        if (!newState.openedViews.has(action.key)) {
            newState.openedViews.add(action.key);
        }
        if (this.state.activeView.unloadWhenHidden) {
            newState.openedViews.delete(this.state.activeView.key);
        }
        if (this.suspendTransitions || osService_1.osService.metadata.isAIO) {
            this.setState({ ...newState });
        }
        else {
            setTimeout(() => this.setStateWithTransition(newState), action.delayBeforeLoad || 0);
        }
        let events = {
            ga: [{
                    eventName: types_6.eAnalyticsEvents.navigate,
                    parameters: {
                        "page": action.text,
                        "description": action.description
                    }
                }]
        };
        session_1.session.runAnalyticsEvent(events).then(() => { });
    }
    onActiveViewChanged(action, params) {
        let { externalRequestMode, outdatedVersion } = this.state;
        let isAllowed = !(0, common_3.isMainViewInactive)(action, externalRequestMode, outdatedVersion);
        if (isAllowed) {
            this.navigateIfNeeded(action);
            if (params) {
                this.onApplyNavigationParams.notify({ view: action.key, params: params });
            }
            setTimeout(() => this.sessionContextData.setSearchDefaultOpen(true), 0);
        }
    }
    onOpenDialog(info) {
        this.dialogView?.show(info);
    }
    refreshUI() {
        this.setState({ ...this.state });
    }
    onDrop(e) {
        if (e.dataTransfer.files.length === 0) {
            return;
        }
        let file = e.dataTransfer.files[0];
        if (!file.name.toLowerCase().endsWith(common_2.INSTALLER_METADATA_FILE_EXTENSION_WITH_DOT.toLowerCase())) {
            return;
        }
        fileAssociation_1.fileAssociation.onOpenFileRequest.notify(file.path);
    }
    onDragOver(_) {
        return false;
    }
    onOmniTextChanged(val) {
        let cleanVal = (val || "").replace(common_3.SEARCH_TEXT_INVALID_CHARS_REGEX, "");
        if (this.state.omniSearchText === cleanVal) {
            return;
        }
        this.setState({ ...this.state, omniSearchText: cleanVal });
    }
    setStateWithTransition(newState) {
        document.startViewTransition(() => this.setState({ ...newState }));
    }
    onOfflineInstallerSelected(oli) {
        if (!oli || this.state.activeView.key === common_3.MAIN_VIEWS.offline.key || dialogService_1.dialogService.hasOpenedDialog()) {
            return;
        }
        this.onActiveViewChanged(common_3.MAIN_VIEWS.offline);
    }
    onSessionDataChanged(sessionData) {
        let nextView = this.state.activeView;
        let wasLoggedIn = this.state.sessionData.loggedIn;
        let externalRequestMode = sessionData.loginChange
            ? this.state.externalRequestMode
            : types_1.eExternalRequestMode.none;
        if (this.state.activeView.key === common_3.MAIN_VIEWS.subscription.key && sessionData.loggedIn) {
            nextView = (0, common_3.getDefaultViewKeyTypeAfterLogin)();
        }
        else if (wasLoggedIn && !sessionData.loggedIn) {
            nextView = Object.values(common_3.MAIN_VIEWS).find(v => v.visible) || common_3.MAIN_VIEWS.subscription;
        }
        this.setState({
            ...this.state,
            sessionData: sessionData,
            activeView: nextView,
            externalRequestMode
        }, async () => {
            if (!wasLoggedIn && sessionData.loggedIn) {
                if (this.lastNavigationUrl) {
                    await this.onOpenProtocolURL(this.lastNavigationUrl);
                }
                else {
                    this.focusOnNavigationItem(this.state.activeView);
                }
            }
        });
    }
    removeFocusTrap() {
        this.setState({ ...this.state, rendererFocusTrap: false });
    }
    async onOpenProtocolURL(url) {
        let viewKey = (0, common_3.getNavigateKeyFromUrl)(url);
        let loginRequest = (0, common_3.getExternalLoginRequest)(url);
        let loginInfo = (0, common_3.getExternalLoginInfo)(url);
        let mainView = common_3.MAIN_VIEWS[viewKey];
        let navParams = {};
        if (viewKey !== null && viewKey in types_1.eMainViewType) {
            if (loginInfo.loginToken && loginInfo.userGuid) {
                await session_1.session.loginOrRefreshFromConfig(loginInfo);
            }
            this.navigateIfNeeded(mainView);
            if (loginRequest === common_3.eExternalLoginRequest.always ||
                loginRequest === common_3.eExternalLoginRequest.ifRequired && !session_1.session.currentlyLoggedIn) {
                await session_1.session.login();
            }
            if (!!mainView.defaultState) {
                navParams.group = mainView.defaultState;
            }
            navParams.productCodes = (0, common_3.getProductCodesFromUrl)(url);
            this.onApplyNavigationParams.notify({ view: viewKey, params: navParams });
            this.lastNavigationUrl = !session_1.session.currentlyLoggedIn ? url : null;
        }
        await osService_1.osService.bringAppToFocus();
    }
    beforeTourClose() {
        this.setSuspendTransitions(false);
        tour_2.tourService.onTourClose.notify();
        tour_2.tourService.isOpen = false;
    }
    async afterTourOpen() {
        this.setSuspendTransitions(true);
        tour_2.tourService.isOpen = true;
    }
    handleTourKeyEvent(key) {
        if (key === keyNames_1.keyNames.arrowRight) {
            tour_2.tourService.navigate(types_5.eTourNavigation.forward);
        }
        else if (key === keyNames_1.keyNames.arrowLeft) {
            tour_2.tourService.navigate(types_5.eTourNavigation.backward);
        }
        else if (key === keyNames_1.keyNames.escape) {
            tour_2.tourService.navigate(types_5.eTourNavigation.stop);
        }
    }
    setSuspendTransitions(suspend) {
        this.suspendTransitions = suspend;
    }
    onExternalInstallationRequest(externalRequestInfo) {
        const installDigestedProducts = externalRequestInfo.productsAndLicenses;
        const setExternalRequestMode = externalRequestInfo.loginChange || this.state.externalRequestMode !== types_1.eExternalRequestMode.none;
        if (setExternalRequestMode) {
            const externalRequestMode = types_1.eExternalRequestMode.install |
                ((0, common_1.areInstallDigestedProductsSBS)(installDigestedProducts)
                    ? types_1.eExternalRequestMode.subscription
                    : types_1.eExternalRequestMode.nonSbs);
            setTimeout(() => this.setState({ ...this.state, externalRequestMode }), common_4.RENDER_DEBOUNCE_MS);
        }
    }
    onExternalActivationRequest(externalRequestInfo) {
        const setExternalRequestMode = externalRequestInfo.loginChange || this.state.externalRequestMode !== types_1.eExternalRequestMode.none;
        const externalRequestMode = types_1.eExternalRequestMode.activate | types_1.eExternalRequestMode.nonSbs;
        if (setExternalRequestMode) {
            setTimeout(() => this.setState({ ...this.state, externalRequestMode }), common_4.RENDER_DEBOUNCE_MS);
        }
    }
    handleSessionContextChange(data) {
        this.sessionContextData = new sessionContext_1.SessionContextData(this.onSessionContextChange, data);
        this.setState({ ...this.state });
    }
    onTourFilterChange(data) {
        if (typeof (data.searchPhrase) === "string") {
            this.onOmniTextChanged(data.searchPhrase);
        }
    }
    focusOnNavigationItem(view) {
        let navigationBarItemId = (0, navigationBarItem_1.getNavigationBarItemId)(view);
        let navigationBarButton = document.getElementById(navigationBarItemId);
        navigationBarButton?.focus();
    }
    async handleUpdateButtonClick(_) {
        if (this.state.externalRequestMode !== types_1.eExternalRequestMode.none) {
            await dialogService_1.dialogService.showOKDialog(translation_1.translation.REMOTE_FINISH_BEFORE_OTHER_ACTION__TITLE, translation_1.translation.REMOTE_FINISH_BEFORE_OTHER_ACTION__MESSAGE, false);
            return;
        }
        this.navigateIfNeeded(common_3.MAIN_VIEWS.products);
        this.onUpdatesAvailable.notify();
    }
}
exports.Application = Application;
__decorate([
    decorators_1.bind
], Application.prototype, "onOpenDialog", null);
__decorate([
    componentDecorators_1.stopEvent
], Application.prototype, "onDrop", null);
__decorate([
    componentDecorators_1.stopEvent
], Application.prototype, "onDragOver", null);
__decorate([
    decorators_1.bind
], Application.prototype, "onExternalInstallationRequest", null);
__decorate([
    decorators_1.bind
], Application.prototype, "onExternalActivationRequest", null);
__decorate([
    decorators_1.bind
], Application.prototype, "handleSessionContextChange", null);
__decorate([
    decorators_1.bind
], Application.prototype, "onTourFilterChange", null);
__decorate([
    decorators_1.bind
], Application.prototype, "handleUpdateButtonClick", null);
