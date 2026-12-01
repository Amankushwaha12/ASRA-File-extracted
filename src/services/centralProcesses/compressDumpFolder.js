"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompressDumpFolder = void 0;
const types_1 = require("./types");
const eventHandler_1 = require("../async/eventHandler");
const types_2 = require("../compression/types");
const common_1 = require("./common");
const logger_1 = require("../log/logger");
const types_3 = require("../types");
const osService_1 = require("../os/osService");
const compressor_1 = require("../compression/compressor");
const utils_1 = require("../utils");
const translation_1 = require("../translation/translation");
const lodash_1 = require("lodash");
const types_4 = require("../os/types");
const devicesService_1 = require("../devices/devicesService");
const EXCLUDE_PATTERNS = ["**/*.zip", "**/*.sqlite"];
const INCLUDE_PATTERN = "**/*";
const PROGRESS_THROTTLE_MS = 150;
const MIN_EXECUTION_TIME = 3000;
class CompressDumpFolder {
    constructor(sessionData, source, targetFileName, excludePatterns) {
        this.cancelMessage = translation_1.translation.COMPRESS__CANCEL__MESSAGE;
        this.failedMessage = translation_1.translation.COMPRESS__FAILED__MESSAGE;
        this.processMessage = translation_1.translation.COMPRESS__PROCESS__MESSAGE;
        this.successMessage = translation_1.translation.COMPRESS__SUCCESS__MESSAGE;
        this.support = (0, common_1.createGenericUserInteractiveSupport)();
        this.sessionData = sessionData;
        this.source = source;
        this.targetFileName = targetFileName;
        this.excludePatterns = excludePatterns;
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.EventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
    }
    async perform() {
        let result;
        let compressProgressReporter = null;
        let start = new Date();
        let paths = [osService_1.osService.dumpPath, ...(devicesService_1.devicesService.physicalDevices.map(device => device.licenseLocation)),
            osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Central"), osService_1.osService.wavesLogsPath];
        let pathsOptions = paths.map(pathOption => {
            return {
                includePattern: INCLUDE_PATTERN, excludePattern: (0, utils_1.globPatternsToString)([...EXCLUDE_PATTERNS, ...this.excludePatterns]),
                path: pathOption,
                type: types_2.ePathOptionType.glob
            };
        });
        if (osService_1.osService.osType === types_4.eOSType.windows) {
            pathsOptions.push({
                includePattern: "wle.log*",
                path: osService_1.osService.extractDirectory(osService_1.osService.wavesUserCachePath),
                type: types_2.ePathOptionType.glob
            });
        }
        try {
            let compressPromise = new Promise((resolve, reject) => {
                try {
                    compressProgressReporter = compressor_1.compressor.compress({
                        paths: pathsOptions,
                        outputFile: osService_1.osService.concatPath(this.targetFileName)
                    });
                    this.onCancelRequest.subscribe(cr => compressProgressReporter?.onCancelRequest.notify(cr));
                    compressProgressReporter.onDone.subscribe(d => resolve(d));
                    compressProgressReporter.onProgress.subscribe((0, lodash_1.throttle)(d => this.onProgress.notify(d), PROGRESS_THROTTLE_MS));
                }
                catch (e) {
                    reject(e);
                }
            });
            result = await compressPromise;
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::perform failed`, types_3.CentralError.parse(e));
            result = {
                success: false,
                title: this.failedMessage,
                description: "",
                duration: 0
            };
        }
        let delta = MIN_EXECUTION_TIME - (0, utils_1.getElapsedTime)(start);
        if (delta > 0) {
            await (0, utils_1.sleep)(delta);
        }
        result = { ...result, duration: (0, utils_1.getElapsedTime)(start) };
        this.onDone.notify(result);
        return result;
    }
    async validate() {
        return {
            status: types_1.eValidationStatus.success,
            issues: []
        };
    }
}
exports.CompressDumpFolder = CompressDumpFolder;
