"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeInstallAbortLogTelemetry = void 0;
const fs_1 = require("fs");
const types_1 = require("../../centralProcesses/types");
const translation_1 = require("../../translation/translation");
const osService_1 = require("../../os/osService");
const userSettings_1 = require("../../configuration/user/userSettings");
const logger_1 = require("../../log/logger");
const common_1 = require("../../instl/common");
const types_2 = require("./types");
const INSTALL_SOURCES_WITH_ABORT_LOG = new Set([
    types_1.eCentralProcessSource.installFromOnline,
    types_1.eCentralProcessSource.installAndActivate,
    types_1.eCentralProcessSource.installFromPath,
    types_1.eCentralProcessSource.customUrlInstallRequest
]);
class NodeInstallAbortLogTelemetry {
    shouldAttachAbortLog(source, result) {
        if (result.success) {
            return false;
        }
        if (!INSTALL_SOURCES_WITH_ABORT_LOG.has(source)) {
            return false;
        }
        let userAbort = translation_1.translation.PROGRESS__ABORTED_BY_THE_USER_TITLE;
        return result.error?.message === userAbort || result.description === userAbort;
    }
    getAbortLogLocation(source) {
        if (source === types_1.eCentralProcessSource.installFromPath) {
            return { subfolder: common_1.OFFLINE_PROCESSES_PATH, filenameRe: types_2.OFFLINE_COPY_OUTPUT_FILENAME_RE };
        }
        return { subfolder: common_1.INSTALL_PROCESSES_PATH, filenameRe: types_2.SYNCCOPY_OUTPUT_FILENAME_RE };
    }
    getNewestOutputFilename(candidates, filenameRe) {
        let best = null;
        for (let c of candidates) {
            if (!filenameRe.test(c.filename)) {
                continue;
            }
            if (!best || c.mtimeMs > best.mtimeMs || (c.mtimeMs === best.mtimeMs && c.filename > best.filename)) {
                best = c;
            }
        }
        return best?.filename ?? null;
    }
    getLogsFolder(subfolder) {
        return osService_1.osService.concatPath(userSettings_1.userSettings.log.logsFolder, subfolder);
    }
    keepLastLines(text, maxLines = types_2.ABORT_LOG_MAX_LINES) {
        let lines = text.replace(/\r\n/g, "\n").split("\n");
        if (lines.length && lines[lines.length - 1] === "") {
            lines.pop();
        }
        if (lines.length <= maxLines) {
            return lines.join("\n");
        }
        return types_2.ABORT_LOG_TRUNCATION_NOTICE + lines.slice(-maxLines).join("\n");
    }
    async collectLatestAbortLog(source) {
        let location = this.getAbortLogLocation(source);
        let dir = this.getLogsFolder(location.subfolder);
        if (!osService_1.osService.existsSync(dir)) {
            return null;
        }
        let names;
        try {
            names = (0, fs_1.readdirSync)(dir);
        }
        catch (e) {
            logger_1.logger.warn("installAbortLogTelemetry::readdir logs folder failed", dir, e);
            return null;
        }
        let scored = [];
        for (let name of names) {
            if (!location.filenameRe.test(name)) {
                continue;
            }
            let full = osService_1.osService.concatPath(dir, name);
            try {
                let st = (0, fs_1.statSync)(full);
                if (!st.isFile()) {
                    continue;
                }
                scored.push({ filename: name, mtimeMs: st.mtimeMs });
            }
            catch {
            }
        }
        let newest = this.getNewestOutputFilename(scored, location.filenameRe);
        if (!newest) {
            return null;
        }
        let path = osService_1.osService.concatPath(dir, newest);
        try {
            return this.keepLastLines((0, fs_1.readFileSync)(path, "utf8"));
        }
        catch (e) {
            logger_1.logger.warn("installAbortLogTelemetry::read instl output log failed", path, e);
            return null;
        }
    }
}
exports.NodeInstallAbortLogTelemetry = NodeInstallAbortLogTelemetry;
