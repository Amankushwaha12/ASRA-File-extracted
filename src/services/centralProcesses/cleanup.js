"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Cleanup = void 0;
const cleanup_1 = require("../cleanup/cleanup");
const types_1 = require("./types");
const types_2 = require("../async/types");
const eventHandler_1 = require("../async/eventHandler");
const common_1 = require("../progress/common");
const types_3 = require("../types");
const logger_1 = require("../log/logger");
const translation_1 = require("../translation/translation");
const common_2 = require("./common");
const utils_1 = require("../utils");
const bundleContentStore_1 = require("../../products/stores/bundleContentStore");
const productGuidsStore_1 = require("../../products/stores/productGuidsStore");
const relatedProductsStore_1 = require("../../products/stores/relatedProductsStore");
class Cleanup {
    constructor(sessionData) {
        this.cancelMessage = translation_1.translation.CLEANUP__CANCEL__MESSAGE;
        this.failedMessage = translation_1.translation.CLEANUP__FAILED__MESSAGE;
        this.processMessage = translation_1.translation.CLEANUP__PROCESSING__MESSAGE;
        this.successMessage = translation_1.translation.CLEANUP__SUCCESS__MESSAGE;
        this.source = types_1.eCentralProcessSource.clearCache;
        this.support = (0, common_2.createGenericUserInteractiveSupport)();
        this.customMessage = true;
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
        this.sessionData = sessionData;
    }
    async perform() {
        let result = {
            success: false,
            title: this.failedMessage,
            description: "",
            duration: 0
        };
        let started = new Date();
        this.onProgress.notify({
            status: types_2.eProgressStatus.running,
            title: this.processMessage,
            description: "",
            progress: common_1.INDECISIVE_PROGRESS,
            canBeCancelled: types_2.eProgressCanBeCancelled.no
        });
        try {
            if (await cleanup_1.cleanup.clearWavesCache()) {
                result = { ...result, success: true, title: this.successMessage };
            }
        }
        catch (e) {
            let parsedError = types_3.CentralError.parse(e);
            logger_1.logger.error("CleanupProcess::perform failed", parsedError);
        }
        Cleanup.clearProductStores();
        result = { ...result, duration: (0, utils_1.getElapsedTime)(started) };
        this.onDone.notify(result);
        return result;
    }
    static clearProductStores() {
        Cleanup.productStores.forEach(productStore => productStore.clear());
    }
    async validate() {
        return {
            status: types_1.eValidationStatus.success,
            issues: []
        };
    }
}
exports.Cleanup = Cleanup;
Cleanup.productStores = [
    bundleContentStore_1.bundleContentStore, productGuidsStore_1.productGuidsStore, relatedProductsStore_1.relatedProductStore
];
