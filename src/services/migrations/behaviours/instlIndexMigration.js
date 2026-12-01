"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InstlIndexMigration = void 0;
const semver_1 = require("semver");
const types_1 = require("../types");
const logger_1 = require("../../log/logger");
const osService_1 = require("../../os/osService");
const types_2 = require("../../types");
const types_3 = require("../../os/types");
const common_1 = require("../../instl/common");
const MIGRATE_VERSION = 10;
class InstlIndexMigration {
    async migrate() {
        let result = types_1.eCentralMigrationResult.success;
        if (osService_1.osService.osType !== types_3.eOSType.windows) {
            logger_1.logger.verbose("InstlIndexMigration::migrate skipped");
            return result;
        }
        logger_1.logger.verbose("InstlIndexMigration::migrate start");
        let centralSupportPath = osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Central");
        try {
            if (!await osService_1.osService.exists(centralSupportPath)) {
                logger_1.logger.verbose("InstlIndexMigration::migrate skipped, no such folder", centralSupportPath);
                return result;
            }
            let currentSupportPath = osService_1.osService.concatPath(centralSupportPath, `V${MIGRATE_VERSION.toString()}`, common_1.INDEX_FILE);
            if (!await osService_1.osService.exists(currentSupportPath)) {
                logger_1.logger.verbose("InstlIndexMigration::migrate skipped", currentSupportPath, " does not exist");
                return result;
            }
            let content = await osService_1.osService.readFile(currentSupportPath);
            let matches = common_1.INSTL_MINIMAL_VERSION_REGEX.exec(content);
            if (matches && matches.length > 1) {
                let existingVersion = (0, semver_1.coerce)((matches[1].replace(/\s+/g, "").replace(/,/g, ".")));
                if (!existingVersion) {
                    logger_1.logger.warn("InstlIndexMigration::migrate skipped due to fail to parse version", currentSupportPath);
                    result = types_1.eCentralMigrationResult.warning;
                }
                else if ((0, semver_1.satisfies)(existingVersion, common_1.MIGRATE_VERSION_PATTERN)) {
                    logger_1.logger.info("InstlIndexMigration::migrate need to overwrite", currentSupportPath, "required", common_1.MIGRATE_VERSION_PATTERN, "found", existingVersion.version);
                    let sourceFile = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", common_1.INDEX_V10_FILE);
                    if (await osService_1.osService.copyFile(sourceFile, currentSupportPath)) {
                        logger_1.logger.info("InstlIndexMigration::migrate copied", currentSupportPath);
                    }
                    else {
                        logger_1.logger.error("InstlIndexMigration::migrate failed to copy file", currentSupportPath);
                        result = types_1.eCentralMigrationResult.fail;
                    }
                }
                else {
                    logger_1.logger.verbose("InstlIndexMigration::migrate skipped, required", common_1.MIGRATE_VERSION_PATTERN, "found", existingVersion.version);
                }
            }
            else {
                logger_1.logger.error("InstlIndexMigration::migrate fail read version", currentSupportPath);
                result = types_1.eCentralMigrationResult.fail;
            }
            return result;
        }
        catch (e) {
            logger_1.logger.error("InstlIndexMigration::migrate failed", types_2.CentralError.parse(e));
            result = types_1.eCentralMigrationResult.fail;
        }
        return result;
    }
}
exports.InstlIndexMigration = InstlIndexMigration;
