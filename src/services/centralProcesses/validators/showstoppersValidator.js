"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShowstoppersValidator = void 0;
const lodash_1 = require("lodash");
const types_1 = require("../types");
const logger_1 = require("../../log/logger");
const osService_1 = require("../../os/osService");
const types_2 = require("../../os/types");
const translation_1 = require("../../translation/translation");
const processList_1 = require("../../processesList/processList");
const shellProcess_1 = require("../../externalProcess/shellProcess");
class ShowstoppersValidator {
    static async getShowStoppers() {
        if (!ShowstoppersValidator._showStoppers) {
            logger_1.logger.verbose("ShowstoppersValidator::getShowStoppers show stoppers are not cached yet, list will be parsed and cached");
            let osType = types_2.eOSType[osService_1.osService.osType];
            let regexFlags = osService_1.osService.osType === types_2.eOSType.windows ? "i" : undefined;
            let rules = (0, lodash_1.castArray)(await osService_1.osService.readJson(osService_1.osService.concatPath(osService_1.osService.appPath, "res", "data", "showstoppers.json")));
            ShowstoppersValidator._showStoppers = [];
            for (let rule of rules) {
                if (rule.os && rule.os !== osType) {
                    continue;
                }
                ShowstoppersValidator._showStoppers.push({
                    displayName: rule.displayName,
                    pattern: new RegExp(rule.pattern, regexFlags),
                    exception: rule.exception ? new RegExp(rule.exception, regexFlags) : undefined,
                    metadata: rule.metadata
                });
            }
            logger_1.logger.verbose(`ShowstoppersValidator::getShowStoppers show stoppers list parsed and cached, There are ${rules.length} process templates known`);
        }
        return ShowstoppersValidator._showStoppers;
    }
    async validate() {
        let result = {
            status: types_1.eValidationStatus.failed,
            issues: []
        };
        let runningProcesses;
        try {
            runningProcesses = await processList_1.processList.getProcesses();
        }
        catch (e) {
            logger_1.logger.error("ShowstoppersValidator::validate getProcesses failed", e);
            result.status = types_1.eValidationStatus.success;
            return result;
        }
        try {
            let showStoppers = await ShowstoppersValidator.getShowStoppers();
            let uniqueRunningProcessNames = (0, lodash_1.uniq)(runningProcesses?.map(rp => rp.processName));
            let alreadyReported = new Set();
            for (let runningProcessName of uniqueRunningProcessNames) {
                let showStopper = showStoppers.find(showStopper => showStopper.pattern.test(runningProcessName));
                if (!showStopper) {
                    continue;
                }
                if (showStopper.metadata && !await this.matchByMetadata(showStopper.metadata, runningProcessName)) {
                    continue;
                }
                if (showStopper.exception?.test(runningProcessName)) {
                    logger_1.logger.verbose("ShowstoppersValidator::validate show stopper exception on process", runningProcessName, "pattern", showStopper.pattern.toString(), "exception", showStopper.exception.toString());
                    continue;
                }
                const PLACE_HOLDER = "{0}";
                let displayName = showStopper.displayName;
                let shouldExtractData = displayName.indexOf(PLACE_HOLDER) >= 0;
                if (shouldExtractData) {
                    let replaceWith = "";
                    let matches = showStopper.pattern.exec(runningProcessName);
                    let currentIndex = 1;
                    if (matches && matches.length > 1) {
                        while (replaceWith === "" && currentIndex < matches.length) {
                            let capturedGroup = matches[currentIndex]?.trim();
                            if (capturedGroup) {
                                replaceWith = capturedGroup;
                            }
                            currentIndex++;
                        }
                    }
                    displayName = displayName.replace(PLACE_HOLDER, replaceWith).trimEnd();
                }
                let displayNameLowerCase = displayName.toLowerCase();
                if (alreadyReported.has(displayNameLowerCase)) {
                    continue;
                }
                alreadyReported.add(displayNameLowerCase);
                result.issues.push(displayName);
            }
            if (result.issues.length === 0) {
                result.status = types_1.eValidationStatus.success;
            }
            else {
                result.status = types_1.eValidationStatus.actionRequired;
                result.issues.splice(0, 0, translation_1.translation.VALIDATION__PLEASE_CLOSE_THE_FOLLOWING_APPLICATIONS_TITLE);
            }
        }
        catch (e) {
            logger_1.logger.error("ShowstoppersValidator::validate failed", e);
            result.issues.push(translation_1.translation.VALIDATION__CANNOT_GET_RUNNING_PROCESSES);
        }
        return result;
    }
    async matchByMetadata(metadata, runningProcessName) {
        switch (osService_1.osService.osType) {
            case types_2.eOSType.mac:
                break;
            case types_2.eOSType.windows:
                if (metadata.companyName) {
                    let cmd = `powershell.exe -command \"(Get-Item (Get-Process -Name '${runningProcessName}').Path).VersionInfo.CompanyName\"`;
                    let stdout = await shellProcess_1.shellProcess.start(cmd);
                    let lines = stdout.split("\n");
                    if (!lines.some(line => line.trim() === metadata.companyName)) {
                        return false;
                    }
                }
                break;
        }
        return true;
    }
}
exports.ShowstoppersValidator = ShowstoppersValidator;
