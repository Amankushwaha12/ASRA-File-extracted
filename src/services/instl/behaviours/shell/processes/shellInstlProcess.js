"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShellInstlProcess = exports.ShellInstlAdminProcess = exports.INSTL_RUN_LIST_FILE_SUFFIX = exports.OUTPUT_FILE_SUFFIX = exports.INSTL_RUN_LIST_FILE_EXTENSION = exports.OUTPUT_FILE_EXTENSION = exports.ABORT_FILE_EXTENSION = void 0;
const chokidar_1 = require("chokidar");
const osService_1 = require("../../../../os/osService");
const promiseFactory_1 = require("../../../../async/promiseFactory");
const eventHandler_1 = require("../../../../async/eventHandler");
const logger_1 = require("../../../../log/logger");
const utils_1 = require("../../../../utils");
const translation_1 = require("../../../../translation/translation");
const types_1 = require("../../../../types");
const elevatedProcess_1 = require("../../../../externalProcess/elevatedProcess");
const common_1 = require("../common");
const types_2 = require("../../../types");
const shellProcess_1 = require("../../../../externalProcess/shellProcess");
const types_3 = require("../../../../async/types");
exports.ABORT_FILE_EXTENSION = "abort";
exports.OUTPUT_FILE_EXTENSION = "log";
exports.INSTL_RUN_LIST_FILE_EXTENSION = "irl";
exports.OUTPUT_FILE_SUFFIX = "output";
exports.INSTL_RUN_LIST_FILE_SUFFIX = "run-list";
class BaseShellInstlProcess {
    constructor(action) {
        this.action = action;
        this.onDataReceived = new eventHandler_1.EventHandler();
        this.onCancelRequest = new eventHandler_1.EventHandler();
        this.outputBufferFilePosition = 0;
        this.isParsingOutputBufferFile = false;
        this.shouldParseOutputBufferFileAgain = false;
        this.cancelled = false;
        this.cancelReason = types_3.eProgressCancelReason.eNone;
        let targetDirectory = osService_1.osService.extractDirectory(action.inputFileName);
        if (!osService_1.osService.makePathSync(targetDirectory)) {
            logger_1.logger.critical("BaseShellInstlProcess:: Can't create output path");
        }
        this.outputBufferFile = osService_1.osService.concatPath(targetDirectory, `${action.command}-${exports.OUTPUT_FILE_SUFFIX}-${action.id}.${exports.OUTPUT_FILE_EXTENSION}`);
        osService_1.osService.writeFileSync(this.outputBufferFile, "");
        this.scriptFile = osService_1.osService.concatPath(targetDirectory, `${action.command}-${exports.INSTL_RUN_LIST_FILE_SUFFIX}-${action.id}.${exports.INSTL_RUN_LIST_FILE_EXTENSION}`);
        let appendIndex = this.action.outputFileName.lastIndexOf(".");
        if (appendIndex < 0) {
            appendIndex = this.action.outputFileName.length;
        }
        this.cancelFile = `${this.action.outputFileName.substring(0, appendIndex)}.${exports.ABORT_FILE_EXTENSION}`;
    }
    get outputBufferPath() {
        return this.outputBufferFile;
    }
    async start(..._args) {
        let watcher = null;
        let interval;
        try {
            watcher = (0, chokidar_1.watch)(this.outputBufferFile, {
                usePolling: true,
                interval: 100
            });
            watcher.on("change", path => this.parseOutputBufferFile(path));
            await this.createAbortFile();
            await this.prepareScriptFiles();
            return await this.executeProcess();
        }
        catch (e) {
            let parsedError = (0, common_1.tryParseErr)(e);
            logger_1.logger.error("BaseShellInstlProcess::start failed", parsedError.message);
            return await (0, promiseFactory_1.reject)(parsedError);
        }
        finally {
            if (interval) {
                clearInterval(interval);
            }
            if (watcher) {
                await watcher.close();
                watcher = null;
            }
            this.deleteAbortFile();
        }
    }
    async createAbortFile() {
        if (!await osService_1.osService.exists(this.cancelFile)) {
            await osService_1.osService.makePath(osService_1.osService.extractDirectory(this.cancelFile));
            await osService_1.osService.writeFile(this.cancelFile, "");
        }
    }
    cancel(cancelRequest) {
        this.deleteAbortFile(cancelRequest);
        return (0, promiseFactory_1.resolve)(true);
    }
    deleteAbortFile(cancelRequest) {
        if (osService_1.osService.existsSync(this.cancelFile)) {
            osService_1.osService.deleteSync(this.cancelFile);
        }
        this.cancelled = true;
        this.cancelReason = cancelRequest?.reason || types_3.eProgressCancelReason.eNone;
        cancelRequest && this.onCancelRequest.notify(cancelRequest);
    }
    async parseOutputBufferFile(path) {
        if (this.isParsingOutputBufferFile) {
            this.shouldParseOutputBufferFileAgain = true;
            return;
        }
        this.isParsingOutputBufferFile = true;
        try {
            do {
                this.shouldParseOutputBufferFileAgain = false;
                let fileReadResult = await osService_1.osService.readFileWithOffset(path, this.outputBufferFilePosition);
                this.outputBufferFilePosition += fileReadResult.bytesRead;
                let newContentLines = (0, utils_1.stringToLines)(fileReadResult.content);
                for (let line of newContentLines) {
                    line && this.onDataReceived.notify(line);
                }
            } while (this.shouldParseOutputBufferFileAgain);
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.warn("BasShellInstlProcess::could not parse buffer file, progress cannot be updated", path, parsedError.message);
        }
        finally {
            this.isParsingOutputBufferFile = false;
        }
    }
    async prepareScriptFiles() {
        await this.action.createInputFile();
        await osService_1.osService.writeFile(this.scriptFile, await this.action.getInstlCommand(this.outputBufferFile));
    }
    getCancelReasonMessage(reason) {
        switch (reason) {
            case types_3.eProgressCancelReason.eNoNetwork:
                return translation_1.translation.INSTALLATION__INSTL_ERROR__SYNC__ASSISTANCE_MESSAGE;
            case types_3.eProgressCancelReason.eAbortedByUser:
                return translation_1.translation.PROGRESS__ABORTED_BY_THE_USER_TITLE;
        }
        return "";
    }
}
class ShellInstlAdminProcess extends BaseShellInstlProcess {
    constructor(action) {
        super(action);
    }
    async executeProcess() {
        let commandToExecute = `"${(0, common_1.getInstlBinaryPath)(types_2.eInstallEngineType.latest)}" run-process --abort-file "${this.cancelFile}" --in "${this.scriptFile}"`;
        logger_1.logger.info("ShellInstlAdminProcess::executeProcess", commandToExecute);
        let stdoutPromise = new Promise(async (innerResolve, innerReject) => {
            this.onCancelRequest.subscribe((cancelRequest) => innerReject(this.getCancelReasonMessage(cancelRequest.reason)));
            try {
                let res = await elevatedProcess_1.elevatedProcess.start(commandToExecute);
                logger_1.logger.verbose("ShellInstlProcess::executeProcess run returned", res);
                this.cancelled ? innerReject(this.getCancelReasonMessage(this.cancelReason)) : innerResolve(res);
            }
            catch (e) {
                logger_1.logger.verbose("ShellInstlProcess::executeProcess run caught an error", e);
                innerReject(e);
            }
        });
        return await stdoutPromise;
    }
}
exports.ShellInstlAdminProcess = ShellInstlAdminProcess;
class ShellInstlProcess extends BaseShellInstlProcess {
    constructor(action) {
        super(action);
        this.process = null;
    }
    async executeProcess() {
        this.process = shellProcess_1.shellProcess.live(`${(0, common_1.getInstlBinaryPath)(types_2.eInstallEngineType.latest)}`, s => s, "run-process", "--in", `${this.scriptFile}`, "--abort-file", `${this.cancelFile}`);
        this.process.onDataReceived.subscribe(s => this.onDataReceived.notify(s));
        let result = await this.process.result.then(lines => lines.join(osService_1.osService.newLineSeparator));
        if (this.cancelled) {
            throw new Error(this.getCancelReasonMessage(this.cancelReason));
        }
        return result;
    }
    async cancel(cancelRequest) {
        if (!this.process) {
            return false;
        }
        let result = false;
        try {
            await super.cancel(cancelRequest);
        }
        catch {
            logger_1.logger.warn("ShellInstlProcess::cancel could not delete abort file");
        }
        this.process = null;
        return result;
    }
}
exports.ShellInstlProcess = ShellInstlProcess;
