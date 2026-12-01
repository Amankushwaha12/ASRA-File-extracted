"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ZipParser = exports.NodeZip = void 0;
const extract_zip_1 = __importDefault(require("extract-zip"));
const archiver_1 = __importDefault(require("archiver"));
const glob_1 = require("glob");
const fs_1 = require("fs");
const promises_1 = require("fs/promises");
const minimatch_1 = require("minimatch");
const types_1 = require("../types");
const logger_1 = require("../../log/logger");
const types_2 = require("../../types");
const types_3 = require("../../async/types");
const eventHandler_1 = require("../../async/eventHandler");
const translation_1 = require("../../translation/translation");
const common_1 = require("../../progress/common");
const utils_1 = require("../../utils");
const osService_1 = require("../../os/osService");
class NodeZip {
    compress(options) {
        let result = new NodeZipWorker();
        result.start(options);
        return result;
    }
}
exports.NodeZip = NodeZip;
class ZipParser {
    decompress(options) {
        let result = new NodeZipExtractWorker();
        result.start(options);
        return result;
    }
}
exports.ZipParser = ZipParser;
class NodeZipWorker {
    constructor() {
        this.outputStream = null;
        this.done = false;
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.RetroactiveEventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
    }
    async start(options) {
        let started = new Date();
        let totalFiles = 0;
        try {
            this.outputStream = (0, fs_1.createWriteStream)(options.outputFile);
            let archive = (0, archiver_1.default)("zip", {
                zlib: { level: 9 }
            });
            let successMessage = {
                success: true, title: translation_1.translation.COMPRESS__SUCCESS__MESSAGE, description: "", duration: 0
            };
            this.outputStream.on("error", error => logger_1.logger.error("NodeZip::compress failed", types_2.CentralError.parse(error)));
            this.outputStream.on("close", () => this.notifyDone({ ...successMessage, duration: (0, utils_1.getElapsedTime)(started) }));
            archive.on("warning", (err) => {
                logger_1.logger.warn("NodeZip::compress has encountered an issue", types_2.CentralError.parse(err));
                if (err.code === "ENOENT") {
                    return;
                }
                else {
                    archive.abort();
                    this.handleError("Escalated warning", err, started);
                }
            });
            archive.on("progress", p => {
                let progress = totalFiles > 0 ? p.entries.processed * 100.0 / totalFiles : common_1.INDECISIVE_PROGRESS;
                this.onProgress.notify({
                    progress: progress, title: translation_1.translation.COMPRESS__PROCESS__MESSAGE, status: types_3.eProgressStatus.running, description: "",
                    canBeCancelled: types_3.eProgressCanBeCancelled.no
                });
            });
            archive.on("error", (err) => this.handleError("Archiver error", err, started));
            archive.pipe(this.outputStream);
            for (let p of options.paths) {
                let archiveOption = p.excludePattern ? { ignore: p.excludePattern, cwd: p.path } : { cwd: p.path };
                if (p.type === types_1.ePathOptionType.file) {
                    let filePath = osService_1.osService.concatPath(p.path, p.includePattern);
                    archive.file(filePath, { name: filePath });
                }
                else if (p.type === types_1.ePathOptionType.folder) {
                }
                else if (p.type === types_1.ePathOptionType.glob) {
                    if (p.includePattern.includes('**')) {
                        archive.glob(p.includePattern, archiveOption, { prefix: p.path });
                    }
                    else {
                        const entries = await (0, promises_1.readdir)(p.path, { withFileTypes: true });
                        for (const ent of entries) {
                            if (!ent.isFile())
                                continue;
                            if (!(0, minimatch_1.minimatch)(ent.name, p.includePattern))
                                continue;
                            const filePath = osService_1.osService.concatPath(p.path, ent.name);
                            archive.file(filePath, { name: filePath });
                        }
                    }
                }
                totalFiles += (0, glob_1.globSync)(p.includePattern, archiveOption)?.length ?? 0;
            }
            archive.finalize().then(() => this.notifyDone({ ...successMessage, duration: (0, utils_1.getElapsedTime)(started) }));
        }
        catch (e) {
            logger_1.logger.error("NodeZip::compress failed", types_2.CentralError.parse(e));
            this.handleError("", e, started);
        }
    }
    handleError(source, error, started) {
        let parsedError = types_2.CentralError.parse(error);
        logger_1.logger.error("NodeZipWorker::handleError", source, parsedError);
        this.notifyDone({
            success: false, description: "",
            title: translation_1.translation.COMPRESS__FAILED__MESSAGE, error: parsedError,
            duration: (0, utils_1.getElapsedTime)(started)
        });
    }
    notifyDone(progressDone) {
        if (this.done) {
            return;
        }
        this.done = true;
        this.outputStream = null;
        this.onDone.notify(progressDone);
    }
}
class NodeZipExtractWorker {
    constructor() {
        this.outputStream = null;
        this.done = false;
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.onDone = new eventHandler_1.RetroactiveEventHandler();
        this.onProgress = new eventHandler_1.EventHandler();
    }
    async start(options) {
        let started = new Date();
        logger_1.logger.log("NodeZipExtractWorker::started", options);
        try {
            this.onProgress.notify({
                progress: 0, title: translation_1.translation.COMPRESS__PROCESS__MESSAGE, status: types_3.eProgressStatus.running, description: "",
                addendum: "extracting files",
                canBeCancelled: types_3.eProgressCanBeCancelled.no
            });
            await (0, extract_zip_1.default)(options.src, { dir: options.dst });
            this.onProgress.notify({
                progress: 100, title: translation_1.translation.COMPRESS__PROCESS__MESSAGE, status: types_3.eProgressStatus.running, description: "",
                canBeCancelled: types_3.eProgressCanBeCancelled.no
            });
            this.notifyDone({
                success: true,
                title: "extraction completed",
                description: "",
                duration: (0, utils_1.getElapsedTime)(started)
            });
        }
        catch (err) {
            this.handleError("extract", err, started);
        }
    }
    handleError(source, error, started) {
        let parsedError = types_2.CentralError.parse(error);
        logger_1.logger.error("NodeZipWorker::handleError", source, parsedError);
        this.notifyDone({
            success: false, description: "",
            title: translation_1.translation.COMPRESS__FAILED__MESSAGE, error: parsedError,
            duration: (0, utils_1.getElapsedTime)(started)
        });
    }
    notifyDone(progressDone) {
        if (this.done) {
            return;
        }
        this.done = true;
        this.outputStream = null;
        this.onDone.notify(progressDone);
    }
}
