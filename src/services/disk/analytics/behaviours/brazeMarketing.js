"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.brazeMarketing = exports.BrazeMarketing = void 0;
const session_1 = require("../../../session/session");
const centralRemoteConfiguration_1 = require("../../configuration/remote/centralRemoteConfiguration");
const brazeService_1 = require("../brazeService");
const common_1 = require("../common");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
class BrazeMarketing {
    constructor(braze = brazeService_1.brazeService) {
        this.identifiedBrazeUserId = "";
        this.processing = false;
        this.jwtRenewal = null;
        this.jwtRenewalAttempts = 0;
        this.lastJwtRenewalTime = 0;
        this.braze = braze;
    }
    init() {
        session_1.session.onSessionDataChange.subscribe(sessionData => this.onSessionDataChange(sessionData));
    }
    async initialize() {
        if (!await this.braze.initialize(this.configuration)) {
            return false;
        }
        this.braze.subscribeToSdkAuthenticationFailures(error => this.onSdkAuthenticationFailure(error));
        return true;
    }
    onSdkAuthenticationFailure(error) {
        logger_1.logger.warn(`${this.constructor.name}::onSdkAuthenticationFailure Braze SDK authentication failed`, error.errorCode, error.reason ?? "");
        if (this.jwtRenewal) {
            return;
        }
        if (Date.now() - this.lastJwtRenewalTime > BrazeMarketing.JWT_RENEWAL_ATTEMPTS_RESET_MS) {
            this.jwtRenewalAttempts = 0;
        }
        if (this.jwtRenewalAttempts >= BrazeMarketing.MAX_JWT_RENEWAL_ATTEMPTS) {
            this.identifiedBrazeUserId = "";
            return;
        }
        this.jwtRenewalAttempts++;
        this.lastJwtRenewalTime = Date.now();
        this.jwtRenewal = this.renewSdkAuthenticationToken(error).finally(() => this.jwtRenewal = null);
    }
    async renewSdkAuthenticationToken(error) {
        try {
            if (!session_1.session.currentlyLoggedIn || !this.identifiedBrazeUserId ||
                !!error.userId && error.userId !== this.identifiedBrazeUserId) {
                return;
            }
            let userDetails = await session_1.session.loadUserDetails();
            if (!session_1.session.currentlyLoggedIn || !userDetails.brazeSdkAuthenticationToken ||
                userDetails.brazeUserId !== this.identifiedBrazeUserId) {
                logger_1.logger.warn(`${this.constructor.name}::renewSdkAuthenticationToken user mismatch or missing token, skipping`);
                return;
            }
            this.braze.setSdkAuthenticationSignature(userDetails.brazeSdkAuthenticationToken);
            logger_1.logger.info(`${this.constructor.name}::renewSdkAuthenticationToken Braze SDK authentication token renewed`);
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::renewSdkAuthenticationToken failed`, types_1.CentralError.parse(e));
        }
    }
    get configuration() {
        return {
            apiKey: centralRemoteConfiguration_1.centralRemoteConfiguration.brazeApiKey,
            baseUrl: centralRemoteConfiguration_1.centralRemoteConfiguration.brazeEndpoint
        };
    }
    async collect(events, sessionData) {
        try {
            if (!sessionData.loggedIn || !session_1.session.currentUserDetails?.gdprFunctionalConsent) {
                return false;
            }
            if (!this.identifiedBrazeUserId || !this.braze.isInitialized) {
                logger_1.logger.verbose(`${this.constructor.name}::collect the user is not identified, skipping`, events.map(e => e.eventName).join(","));
                return false;
            }
            return events.map(e => this.braze.logCustomEvent(e.eventName, e.properties)).every(queued => queued);
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::collect failed`, types_1.CentralError.parse(e));
            return false;
        }
    }
    async onSessionDataChange(sessionData) {
        if (this.processing) {
            return;
        }
        this.processing = true;
        try {
            if (!sessionData.loggedIn || !sessionData.userGuid) {
                if (this.identifiedBrazeUserId) {
                    this.braze.logout();
                    this.identifiedBrazeUserId = "";
                    this.jwtRenewalAttempts = 0;
                }
                return;
            }
            if (!session_1.session.currentUserDetails?.gdprFunctionalConsent) {
                if (this.identifiedBrazeUserId) {
                    this.braze.disable();
                    this.identifiedBrazeUserId = "";
                    this.jwtRenewalAttempts = 0;
                }
                return;
            }
            if (!(0, common_1.isAnalyticsAllowedOnThisInstallation)()) {
                return;
            }
            let brazeUserId = session_1.session.currentUserDetails?.brazeUserId ?? "";
            let brazeSdkAuthenticationToken = session_1.session.currentUserDetails?.brazeSdkAuthenticationToken;
            if (!brazeUserId) {
                logger_1.logger.verbose(`${this.constructor.name}::onSessionDataChange user identifier is missing, skipping`);
                return;
            }
            if (this.identifiedBrazeUserId === brazeUserId) {
                return;
            }
            if (!this.braze.isInitialized && !await this.initialize()) {
                return;
            }
            this.braze.changeUser(brazeUserId, brazeSdkAuthenticationToken);
            this.braze.automaticallyShowInAppMessages();
            this.braze.openSession();
            this.identifiedBrazeUserId = brazeUserId;
            this.jwtRenewalAttempts = 0;
            logger_1.logger.info(`${this.constructor.name}::onSessionDataChange Braze session started`);
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::onSessionDataChange failed`, types_1.CentralError.parse(e));
        }
        finally {
            this.processing = false;
        }
    }
}
exports.BrazeMarketing = BrazeMarketing;
BrazeMarketing.MAX_JWT_RENEWAL_ATTEMPTS = 3;
BrazeMarketing.JWT_RENEWAL_ATTEMPTS_RESET_MS = 10 * 60 * 1000;
exports.brazeMarketing = new BrazeMarketing();
