"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseCentralProductProcess = void 0;
const types_1 = require("./types");
const eventHandler_1 = require("../async/eventHandler");
const logger_1 = require("../log/logger");
const common_1 = require("./common");
const types_2 = require("../async/types");
const statistics_1 = require("../statistics/statistics");
const types_3 = require("../types");
const decorators_1 = require("../decorators/decorators");
const utils_1 = require("../utils");
const lodash_1 = require("lodash");
const connection_1 = require("../network/connection");
const types_4 = require("../network/types");
const promiseFactory_1 = require("../async/promiseFactory");
const translation_1 = require("../translation/translation");
const NETWORK_DOWN_FAILURE_MS = 8000;
class BaseCentralProductProcess {
    constructor(sessionData, installSource, products, sourceDevice, targetDevice, validators, instrumentDataFolder, createShortcuts, runVersionOrganizer, clearDawCache = false) {
        this.iconProgressBar = true;
        this.done = false;
        this.shouldReport = false;
        this.restartRequired = false;
        this.source = installSource;
        this.sessionData = sessionData;
        this.products = products;
        this.sourceDevice = sourceDevice;
        this.targetDevice = targetDevice;
        this.validators = validators;
        this.instrumentDataFolder = instrumentDataFolder;
        this.createShortcuts = createShortcuts;
        this.runVersionOrganizer = runVersionOrganizer;
        this.clearDawCache = clearDawCache;
        this.onDone = new eventHandler_1.EventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.bindEvents();
    }
    bindEvents() {
        this.onDone.subscribe(result => this.doOnDone(result));
        this.onProgress.subscribe(p => {
            this.restartRequired = this.restartRequired || !!p.restartRequired;
        });
    }
    async perform() {
        let result;
        let started = new Date();
        let networkDownPromise;
        let networkDownTimeout;
        let onStatusChangedId;
        if (this.done) {
            this.done = false;
            this.bindEvents();
        }
        try {
            networkDownPromise = new Promise((resolve, reject) => {
                if (this.requiresNetwork) {
                    onStatusChangedId = connection_1.connection.onStatusChanged.subscribe((onlineStatus) => {
                        if (onlineStatus === types_4.eOnlineStatus.noNetwork) {
                            networkDownTimeout = setTimeout(() => {
                                this.onCancelRequest.notify({ reason: types_2.eProgressCancelReason.eNoNetwork });
                                reject(translation_1.translation.INSTALLATION__INSTL_ERROR__SYNC__ASSISTANCE_MESSAGE);
                            }, NETWORK_DOWN_FAILURE_MS);
                        }
                        else {
                            clearTimeout(networkDownTimeout);
                        }
                    });
                }
            });
            result = await (0, promiseFactory_1.first)([this.doPerform(), networkDownPromise]);
            result = {
                ...result, description: result.description || `${this.products.map(p => p.name).join(",")}`,
                restartRequired: this.restartRequired
            };
        }
        catch (e) {
            let parsedError = types_3.CentralError.parse(e);
            logger_1.logger.error("BaseCentralProductProcess::perform failed", parsedError);
            result = {
                success: false, title: this.failedMessage, error: parsedError,
                description: parsedError.message, duration: (0, utils_1.getElapsedTime)(started)
            };
        }
        this.requiresNetwork && connection_1.connection.onStatusChanged.unsubscribeByID(onStatusChangedId);
        this.onDone.notify(result);
        return result;
    }
    async validate() {
        this.shouldReport = false;
        let result = await (0, common_1.getValidationResult)(this.validators);
        if (result.status === types_1.eValidationStatus.success) {
            this.shouldReport = true;
        }
        return result;
    }
    async doOnDone(result) {
        this.done = true;
        this.onProgress.unsubscribeAll();
        try {
            if (this.shouldReport) {
                this.shouldReport = false;
                await statistics_1.statistics.report(this.sessionData, this.source, (0, lodash_1.uniq)(this.products?.map(p => p.versionID) ?? []), result);
            }
        }
        catch {
        }
    }
}
exports.BaseCentralProductProcess = BaseCentralProductProcess;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("BaseCentralProductProcess::perform")
], BaseCentralProductProcess.prototype, "perform", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("BaseCentralProductProcess::validate")
], BaseCentralProductProcess.prototype, "validate", null);
