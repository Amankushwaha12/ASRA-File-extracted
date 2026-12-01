"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.brazeService = exports.BrazeService = void 0;
const electron_1 = require("electron");
const url_1 = require("url");
const logger_1 = require("../log/logger");
const types_1 = require("../types");
class BrazeService {
    constructor() {
        this.braze = null;
        this.initialized = false;
        this.inAppMessagesEnabled = false;
        this.authenticationFailuresSubscribed = false;
    }
    get isInitialized() {
        return this.initialized;
    }
    loadSdk() {
        let sdkUrl = (0, url_1.pathToFileURL)(require.resolve("@braze/web-sdk")).href;
        return electron_1.webFrame.executeJavaScript(`import(${JSON.stringify(sdkUrl)})`);
    }
    async initialize(config) {
        try {
            if (this.initialized) {
                return true;
            }
            if (!config.apiKey || !config.baseUrl) {
                logger_1.logger.verbose(`${this.constructor.name}::initialize Braze configuration is missing, skipping`);
                return false;
            }
            this.braze ||= await this.loadSdk();
            this.braze.enableSDK();
            this.initialized = this.braze.initialize(config.apiKey, { baseUrl: config.baseUrl, enableLogging: false, allowUserSuppliedJavascript: false, enableSdkAuthentication: true });
            if (!this.initialized) {
                logger_1.logger.warn(`${this.constructor.name}::initialize Braze SDK failed to initialize`);
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::initialize failed`, types_1.CentralError.parse(e));
        }
        return this.initialized;
    }
    changeUser(userIdentifier, sdkAuthenticationToken) {
        try {
            this.initialized && this.braze?.changeUser(userIdentifier, sdkAuthenticationToken);
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::changeUser failed`, types_1.CentralError.parse(e));
        }
    }
    openSession() {
        try {
            this.initialized && this.braze?.openSession();
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::openSession failed`, types_1.CentralError.parse(e));
        }
    }
    automaticallyShowInAppMessages() {
        try {
            if (this.initialized && !this.inAppMessagesEnabled) {
                this.braze?.automaticallyShowInAppMessages();
                this.inAppMessagesEnabled = true;
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::automaticallyShowInAppMessages failed`, types_1.CentralError.parse(e));
        }
    }
    logCustomEvent(eventName, eventProperties) {
        try {
            return this.initialized && !!this.braze?.logCustomEvent(eventName, eventProperties);
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::logCustomEvent failed`, types_1.CentralError.parse(e));
            return false;
        }
    }
    setSdkAuthenticationSignature(sdkAuthenticationToken) {
        try {
            return this.initialized && !!this.braze?.setSdkAuthenticationSignature(sdkAuthenticationToken);
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::setSdkAuthenticationSignature failed`, types_1.CentralError.parse(e));
            return false;
        }
    }
    subscribeToSdkAuthenticationFailures(callback) {
        try {
            if (this.initialized && !this.authenticationFailuresSubscribed) {
                this.braze?.subscribeToSdkAuthenticationFailures(callback);
                this.authenticationFailuresSubscribed = true;
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::subscribeToSdkAuthenticationFailures failed`, types_1.CentralError.parse(e));
        }
    }
    logout() {
        try {
            this.initialized && this.braze?.logout(() => logger_1.logger.info(`${this.constructor.name}::logout completed`), () => logger_1.logger.warn(`${this.constructor.name}::logout failed`));
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::logout failed`, types_1.CentralError.parse(e));
        }
        finally {
            this.initialized = false;
            this.inAppMessagesEnabled = false;
            this.authenticationFailuresSubscribed = false;
        }
    }
    disable() {
        try {
            this.braze?.disableSDK();
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::disable failed`, types_1.CentralError.parse(e));
        }
        finally {
            this.initialized = false;
            this.inAppMessagesEnabled = false;
            this.authenticationFailuresSubscribed = false;
        }
    }
}
exports.BrazeService = BrazeService;
exports.brazeService = new BrazeService();
