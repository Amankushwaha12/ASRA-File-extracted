"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShellInstlProcessProgressHandler = void 0;
const lodash_1 = require("lodash");
const common_1 = require("../../../../progress/common");
const types_1 = require("../../../../async/types");
const common_2 = require("../common");
const utils_1 = require("../../../../utils");
const instlProgressPatternMap_1 = require("./instlProgressPatternMap");
const path_1 = require("path");
const common_3 = require("../../../../../areas/shared/common");
const translation_1 = require("../../../../translation/translation");
const instlActionFactory_1 = require("../actions/instlActionFactory");
const logger_1 = require("../../../../log/logger");
const PROGRESS_REGEX = /progress:? (\d+|\.{3})? ?of ?(\d+|\.{3})?;(.+)$/i;
const DOWNLOAD_DESCRIPTION_PROGRESS_REGEX = /Downloaded (\d+) of (\d+) files, Downloaded ([0-9a-z.]+) of ([0-9a-z.]+), Speed ([0-9a-z.]+)/i;
const CURL_WRITE_OUT_REGEX = /^progress:.*?bytes,/i;
const END_OF_PHASE_REGEX = new RegExp(common_2.END_OF_PHASE_ENTRY, "i");
const PROGRESS_RESTART_REQUIRED_REGEX = /This installation requires that you restart your computer|Restart_required_IID/i;
const INSTL_ACTION_PHASE_REGEX = new RegExp(`[0-9]{14}-(${Object.values(instlActionFactory_1.eInstlActionPhase).filter(v => !!v).join("|")})\.[a-z]{2,4}$`);
const PATH_COMPONENT_REGEX = /[^\\\/]+/;
const PATH_WORD_REGEX = /[a-zA-Z0-9]+/;
const ASTERISK_BASENAME_REGEX = /[\\\/]\*$/;
const THROTTLE_MS = 250;
const ADDENDUM_VISIBLE_THRESHOLD = 15;
const DETAILS_MAX_PLACEHOLDER_CHARS = 30;
const PREVIOUS_PHASE_TOTAL_IGNORE_MS = 2000;
class ShellInstlProcessProgressHandler {
    constructor(process, phaseFactors, getPhaseMarkerCount = () => 0, getTime = () => Date.now()) {
        this.process = process;
        this.title = process.processMessage;
        this.phasesFactors = phaseFactors;
        this.currentPhase = 0;
        this.currentProgress = common_1.INDECISIVE_PROGRESS;
        this.currentStep = 0;
        this.currentTotalSteps = Math.max(this.phasesFactors.length, 1);
        this.currentPhaseLowerLimit = 0;
        this.currentPhaseUpperLimit = phaseFactors[this.currentPhase];
        this.restartRequired = false;
        this.throttledProgressNotify = (0, lodash_1.throttle)((p) => this.process.onProgress.notify(p), THROTTLE_MS);
        this.getPhaseMarkerCount = getPhaseMarkerCount;
        this.lastStageMatch = null;
        this.actionPhaseMatch = null;
        this.downloadStartedStep = null;
        this.showInstallationDetails = this.shouldShowInstallationDetails(process);
        this.lastDetailString = "";
        this.currentProductString = "";
        this.phaseTotalSteps = this.phasesFactors.map(() => null);
        this.getTime = getTime;
        this.currentPhaseStartedAt = this.getTime();
    }
    handleProgress(data) {
        if (!data) {
            return;
        }
        data = data.trim();
        if (CURL_WRITE_OUT_REGEX.test(data)) {
            return;
        }
        else {
            let addendum = this.getDetailTextFromDescription(data);
            let matches = PROGRESS_REGEX.exec(data);
            if (matches && matches.length > 3) {
                let currentStepNo = ShellInstlProcessProgressHandler.tryParseNumber(matches[1]);
                let totalSteps = ShellInstlProcessProgressHandler.tryParseNumber(matches[2]);
                let description = matches[3];
                if (this.shouldIgnoreProgressForPreviousPhase(totalSteps)) {
                    return;
                }
                if (this.didTotalStepsChange(totalSteps)) {
                    this.syncPhaseForTotalSteps(totalSteps);
                }
                if (DOWNLOAD_DESCRIPTION_PROGRESS_REGEX.test(description)) {
                    matches = DOWNLOAD_DESCRIPTION_PROGRESS_REGEX.exec(description);
                    if (this.downloadStartedStep === null) {
                        this.downloadStartedStep = this.currentStep;
                    }
                    let [_, downloadedFiles, , totalSizeDownloadedStr, totalSizeStr, speedStr] = matches;
                    if (speedStr[0] !== '0') {
                        let downloaded = (0, common_3.toDownloadSizeString)(totalSizeDownloadedStr);
                        let sizeInMb = (0, common_3.toDownloadSizeString)(totalSizeStr);
                        let bps = `${(0, common_3.toDownloadSizeString)(speedStr)}/s`;
                        if (((0, common_3.compareDownloadSizes)(totalSizeDownloadedStr, totalSizeStr) ?? -1) > 0) {
                            addendum = translation_1.translation.PROGRESS__HOLDING_ON__TITLE;
                        }
                        else {
                            this.currentStep = this.downloadStartedStep + parseInt(downloadedFiles);
                            addendum = `${downloaded} / ${sizeInMb} @ ${bps}`;
                        }
                    }
                }
                else {
                    this.currentStep = currentStepNo !== common_1.INDECISIVE_PROGRESS ? currentStepNo : this.currentTotalSteps > 0 ? this.currentStep + 1 : this.currentStep;
                    this.currentTotalSteps = totalSteps !== common_1.INDECISIVE_PROGRESS && totalSteps > 0 ? totalSteps : this.currentTotalSteps;
                }
                let factor = this.phasesFactors[this.currentPhase];
                let progress = this.currentTotalSteps > 0 ? this.currentStep / this.currentTotalSteps * 100 * factor : 0;
                this.currentProgress = Math.min(progress + this.currentPhaseLowerLimit * 100.0, this.currentPhaseUpperLimit * 100.0, 99.0);
                this.restartRequired ||= PROGRESS_RESTART_REQUIRED_REGEX.test(description);
                this.updateActionPhase(description);
                this.updateTitle(description);
                if (addendum) {
                    this.lastDetailString = addendum;
                }
                addendum ||= this.lastDetailString;
                if (!addendum && this.currentProgress <= ADDENDUM_VISIBLE_THRESHOLD) {
                    addendum = this.process.addendumMessage;
                }
                this.throttledProgressNotify({
                    title: this.title,
                    progress: this.currentProgress,
                    addendum: addendum,
                    description: description,
                    status: types_1.eProgressStatus.running,
                    restartRequired: this.restartRequired
                });
            }
            else {
                if (this.currentProgress < 0) {
                    this.throttledProgressNotify({
                        progress: 0,
                        title: this.title,
                        description: "Started...",
                        status: types_1.eProgressStatus.running,
                        restartRequired: this.restartRequired
                    });
                }
                else {
                    let advancePhase = END_OF_PHASE_REGEX.test(data);
                    if (advancePhase) {
                        this.syncPhaseFromMarkers();
                    }
                }
            }
        }
    }
    async flushProgressReports() {
        this.throttledProgressNotify.flush();
        return await (0, utils_1.sleep)(THROTTLE_MS);
    }
    updateActionPhase(description) {
        let match = description.match(INSTL_ACTION_PHASE_REGEX);
        let newPhase;
        if (match) {
            newPhase = match[1];
            if (newPhase !== this.actionPhaseMatch) {
                this.currentProductString = "";
            }
            this.actionPhaseMatch = newPhase;
            logger_1.logger.log(`Entering installation phase: ${this.actionPhaseMatch}`);
        }
    }
    updateTitle(description) {
        if (!description) {
            return;
        }
        if (this.process.processMessage === translation_1.translation.PROGRESS__SHUTDOWN_WLS__EXECUTION_TITLE) {
            this.title = translation_1.translation.PROGRESS__SHUTDOWN_WLS__EXECUTION_TITLE;
            return;
        }
        let match = instlProgressPatternMap_1.INSTL_PROGRESS_PATTERN_MAP.find(p => p.descriptionPattern.test(description));
        let title;
        if (match) {
            this.lastStageMatch = match;
            title = (this.actionPhaseMatch === instlActionFactory_1.eInstlActionPhase.installSamples) && match.title2ndPhase || match.title;
            this.title = title || this.title;
        }
    }
    static tryParseNumber(value) {
        try {
            let result = Number(value);
            return isNaN(result) ? common_1.INDECISIVE_PROGRESS : result;
        }
        catch {
            return common_1.INDECISIVE_PROGRESS;
        }
    }
    syncPhaseFromMarkers() {
        let phaseMarkerCount = Math.max(0, this.getPhaseMarkerCount());
        let newPhase = Math.min(phaseMarkerCount, this.phasesFactors.length - 1);
        if (newPhase <= this.currentPhase) {
            return;
        }
        this.currentPhase = newPhase;
        this.currentPhaseLowerLimit = this.phasesFactors
            .slice(0, this.currentPhase)
            .reduce((sum, phaseFactor) => sum + phaseFactor, 0);
        this.currentPhaseUpperLimit = this.currentPhaseLowerLimit + this.phasesFactors[this.currentPhase];
        this.currentProgress = Math.min(this.currentPhaseLowerLimit * 100, 99);
        this.currentStep = 0;
        this.currentTotalSteps = 0;
        this.lastDetailString = "";
        this.downloadStartedStep = null;
        this.currentPhaseStartedAt = this.getTime();
    }
    didTotalStepsChange(totalSteps) {
        return totalSteps !== common_1.INDECISIVE_PROGRESS &&
            totalSteps > 0 &&
            totalSteps !== this.currentTotalSteps;
    }
    syncPhaseForTotalSteps(totalSteps) {
        let currentPhaseTotal = this.phaseTotalSteps[this.currentPhase];
        if ((currentPhaseTotal !== null && currentPhaseTotal !== totalSteps) || this.doesTotalMatchPreviousPhase(totalSteps)) {
            this.syncPhaseFromMarkers();
        }
        this.phaseTotalSteps[this.currentPhase] = totalSteps;
    }
    shouldIgnoreProgressForPreviousPhase(totalSteps) {
        if (totalSteps === common_1.INDECISIVE_PROGRESS || totalSteps <= 0 || this.currentPhase === 0) {
            return false;
        }
        let previousPhaseTotal = this.phaseTotalSteps[this.currentPhase - 1];
        let timeSincePhaseStarted = this.getTime() - this.currentPhaseStartedAt;
        return previousPhaseTotal === totalSteps && timeSincePhaseStarted < PREVIOUS_PHASE_TOTAL_IGNORE_MS;
    }
    doesTotalMatchPreviousPhase(totalSteps) {
        if (this.currentPhase === 0) {
            return false;
        }
        return this.phaseTotalSteps[this.currentPhase - 1] === totalSteps;
    }
    getLastStageMatch() {
        return this.lastStageMatch;
    }
    getInstlActionPhase() {
        return this.actionPhaseMatch;
    }
    shouldShowInstallationDetails(process) {
        return instlProgressPatternMap_1.INSTL_PROCESS_SOURCES_FOR_PROGRESS_DETAIL.includes(process.source);
    }
    getDetailTextFromDescription(description) {
        if (!this.showInstallationDetails) {
            return "";
        }
        let pattern = instlProgressPatternMap_1.INSTL_PROGRESS_DETAIL_PATTERN_MAP.find(p => p.descriptionPattern.test(description));
        let detailString;
        let filename;
        if (pattern) {
            let matches = pattern.descriptionPattern.exec(description);
            let replacements = matches
                .slice(1)
                .map(s => s.endsWith("'") ? s.slice(1, -1) : s);
            if (pattern.oneBasedFigure) {
                replacements[0] = (parseInt(replacements[0]) + 1).toString();
            }
            else if (pattern.basename) {
                replacements[0] = (0, path_1.basename)(ASTERISK_BASENAME_REGEX.test(replacements[0]) ? replacements[0].slice(0, -2) : replacements[0]);
            }
            filename = replacements[0];
            replacements = replacements.map(s => this.shortenDetailStringIfNeeded(s));
            if (pattern.productName && !replacements[0].includes("...")) {
                if (typeof (replacements[0]) === "undefined") {
                    return "";
                }
                this.currentProductString = `${replacements[0].replace(/_/g, ' ')}\n`;
                return "";
            }
            else {
                detailString = (0, utils_1.stringFormat)(pattern.title, ...replacements);
                if (detailString && replacements.length === 1) {
                    let currentProductString = this.currentProductString.toLowerCase().replace(/ /g, "");
                    let filenameString = filename.replace(/\..*$/, "").toLowerCase().replace(/[ _]/g, '');
                    if (currentProductString.startsWith(filenameString)) {
                        return `\n${detailString}`;
                    }
                }
            }
            return `${this.currentProductString}${detailString}`;
        }
        return "";
    }
    shortenDetailStringIfNeeded(detailString) {
        if (detailString.length > DETAILS_MAX_PLACEHOLDER_CHARS) {
            let pos = detailString.length - DETAILS_MAX_PLACEHOLDER_CHARS;
            if (PATH_COMPONENT_REGEX.test(detailString[pos - 1])) {
                let slice = detailString.slice(pos);
                if (slice.includes("/") || slice.includes("\\")) {
                    pos += (slice.match(PATH_COMPONENT_REGEX) ?? [""])[0].length;
                }
                else {
                    pos += (slice.match(PATH_WORD_REGEX) ?? [""])[0].length;
                }
                if (detailString.length - pos <= 8) {
                    pos = detailString.length - DETAILS_MAX_PLACEHOLDER_CHARS;
                }
            }
            return (pos > 3) ? `...${detailString.slice(pos)}` : detailString;
        }
        return detailString;
    }
}
exports.ShellInstlProcessProgressHandler = ShellInstlProcessProgressHandler;
