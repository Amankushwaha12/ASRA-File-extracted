"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.migrations = void 0;
const types_1 = require("./types");
const instlIndexMigration_1 = require("./behaviours/instlIndexMigration");
class Migrations {
    async migrate() {
        let result = types_1.eCentralMigrationResult.success;
        let migrationsToPerform = [
            new instlIndexMigration_1.InstlIndexMigration()
        ];
        for (let migration of migrationsToPerform) {
            let currentMigrationResult = await migration.migrate();
            switch (currentMigrationResult) {
                case types_1.eCentralMigrationResult.fail:
                    result = currentMigrationResult;
                    break;
                case types_1.eCentralMigrationResult.warning:
                    result = result === types_1.eCentralMigrationResult.success ? currentMigrationResult : result;
                    break;
                case types_1.eCentralMigrationResult.success:
                default:
            }
        }
        return result;
    }
}
exports.migrations = new Migrations();
