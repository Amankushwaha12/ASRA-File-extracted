"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdminProcess = void 0;
const path_1 = require("path");
const sudo_prompt_1 = require("sudo-prompt");
const osService_1 = require("../../os/osService");
const logger_1 = require("../../log/logger");
const appInformationService_1 = require("../../appInformation/appInformationService");
const shellProcess_1 = require("../shellProcess");
const utils_1 = require("../../utils");
const types_1 = require("../../types");
const types_2 = require("../../os/types");
class AdminProcess {
    constructor(ignoreStdError = false) {
        this.ignoreStdError = ignoreStdError;
    }
    start(command, ...args) {
        if (process.env["CentralRunAsAdmin"] === "Yes") {
            logger_1.logger.verbose("AdminProcess::start (de-elevated)", command, ...args);
            let [executable, ...commandArgs] = (0, utils_1.commandLineParser)(command);
            let child = shellProcess_1.shellProcess.live(executable, s => s, ...commandArgs);
            return child.result.then(lines => lines.join(osService_1.osService.newLineSeparator));
        }
        else {
            logger_1.logger.verbose("AdminProcess::start", command, ...args);
            if (!AdminProcess.sOptions) {
                AdminProcess.sOptions = {
                    name: appInformationService_1.appInformationService.name,
                    icns: (0, path_1.resolve)(osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "images", "icon.icns"))
                };
            }
            return new Promise((resolve, reject) => {
                try {
                    AdminProcess.sudoExecWrapper(command, AdminProcess.processCallback("", this.ignoreStdError, resolve, reject));
                }
                catch (e) {
                    logger_1.logger.verbose("AdminProcess::start error:", e);
                    reject(e);
                }
            });
        }
    }
    static sudoExecWrapper(command, callback) {
        const execFunc = () => (0, sudo_prompt_1.exec)(command, AdminProcess.sOptions, callback);
        if (osService_1.osService.osType === types_2.eOSType.windows) {
            let tempFolderPath = osService_1.osService.concatPath(osService_1.osService.dumpPath, AdminProcess.tempFolder);
            let originalTempPath = process.env.TEMP;
            if (!osService_1.osService.existsSync(tempFolderPath)) {
                osService_1.osService.makePathSync(tempFolderPath);
            }
            process.env.TEMP = process.env.TMP = tempFolderPath;
            try {
                execFunc();
            }
            catch (e) {
                process.env.TEMP = process.env.TMP = originalTempPath;
                throw (e);
            }
            process.env.TEMP = process.env.TMP = originalTempPath;
        }
        else {
            execFunc();
        }
    }
    static processCallback(processTitle, ignoreStdError, resolve, reject) {
        return (error, stdout, stderr) => {
            if (error || stderr) {
                logger_1.logger.error(`AdminProcess::processCallback ${processTitle} an error code or stderr was detected`, osService_1.osService.newLineSeparator, [`ignore standard error [${ignoreStdError}]`,
                    `error ${error?.toString?.()}`,
                    `error code ${error?.code ?? "No Error Code"}`,
                    `stderr ${stderr?.toString?.() ?? stderr}`,
                    `stdout ${stdout?.toString?.() ?? stdout}`].join(osService_1.osService.newLineSeparator));
            }
            else {
                logger_1.logger.verbose([`AdminProcess::processCallback ${processTitle} completed`,
                    error && `error ${error}`, stdout && `stdout: ${stdout}`, stderr && `stderr: ${stderr}`]
                    .filter(e => !!e)
                    .join(`${osService_1.osService.newLineSeparator}\t`));
            }
            if (error || (!ignoreStdError && stderr && stderr.toString().trim())) {
                reject(stderr && !ignoreStdError ? stderr.toString() : error);
            }
            else {
                resolve(stdout);
            }
        };
    }
    static uninstallHelper() {
        const uninstallScript = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", "uninstallHelperTool.sh");
        const adminProc = new AdminProcess();
        return adminProc.start(`'${uninstallScript}'`, []).then(() => true)
            .catch((err) => types_1.CentralError.parse(err).message.includes("Operation now in progress"));
    }
}
exports.AdminProcess = AdminProcess;
AdminProcess.sOptions = null;
AdminProcess.tempFolder = "adminProcess";
