"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SmJobBlessProcess = void 0;
const osService_1 = require("../../os/osService");
const logger_1 = require("../../log/logger");
const shellProcess_1 = require("../shellProcess");
const types_1 = require("../../types");
const adminProcess_1 = require("./adminProcess");
class SmJobBlessProcess {
    constructor(ignoreStdError = false) {
        this.ignoreStdError = ignoreStdError;
        this.targetDirectory = osService_1.osService.concatPath(osService_1.osService.dumpPath, "helper");
        if (!osService_1.osService.makePathSync(this.targetDirectory)) {
            logger_1.logger.critical("SmJobBlessProcess:: Can't create output path");
        }
    }
    async start(command, ...args) {
        logger_1.logger.verbose("SmJobBlessProcess::start", command, ...args);
        let scriptFile = this.getPath('helperRunFile', 'irl');
        let logFile = this.getPath('helper', 'log');
        let commandToRun = `'${SmJobBlessProcess.getHelperBinaryPath()}' --path '${scriptFile}' --log '${logFile}'`;
        osService_1.osService.writeFileSync(scriptFile, command);
        try {
            return await shellProcess_1.shellProcess.start(commandToRun);
        }
        catch (e) {
            let errMsg = types_1.CentralError.parse(e).message;
            if ((errMsg.includes("installed helper is newer than") || errMsg.includes("helper connection error"))
                && !args.includes("calledAgain") && await adminProcess_1.AdminProcess.uninstallHelper()) {
                return await this.start(command, args.push("calledAgain"));
            }
            throw e;
        }
    }
    getPath(preName, fileType) {
        const timestamp = new Date().valueOf();
        return osService_1.osService.concatPath(this.targetDirectory, `${preName}-${timestamp}.${fileType}`);
    }
    static getHelperBinaryPath() {
        return osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "bin", "InstlHelperApplication.app", "Contents", "MacOS", "InstlHelperApplication");
    }
}
exports.SmJobBlessProcess = SmJobBlessProcess;
