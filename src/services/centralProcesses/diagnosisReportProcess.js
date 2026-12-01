"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DiagnosisReportProcess = void 0;
const types_1 = require("./types");
const translation_1 = require("../translation/translation");
const baseCentralSimpleProcess_1 = require("./baseCentralSimpleProcess");
const logger_1 = require("../log/logger");
const osService_1 = require("../os/osService");
const types_2 = require("../types");
const diagnostics_1 = require("../diagnosis/diagnostics");
const centralSettings_1 = require("../configuration/central/centralSettings");
const utils_1 = require("../utils");
const common_1 = require("./common");
class DiagnosisReportProcess extends baseCentralSimpleProcess_1.BaseCentralSimpleProcess {
    constructor(sessionData, source) {
        super(sessionData, source, []);
        this.cancelMessage = "";
        this.failedMessage = translation_1.translation.DIAGNOSIS__FAILED__MESSAGE;
        this.processMessage = translation_1.translation.DIAGNOSIS__PROCESS__MESSAGE;
        this.successMessage = translation_1.translation.DIAGNOSIS__SUCCESS__MESSAGE;
    }
    async doPerform() {
        let result = { title: this.successMessage, success: true, description: "", duration: 0 };
        let reports;
        let onDoneId = diagnostics_1.diagnostics.onDone.subscribe(d => this.onDone.notify(d));
        let onProgressId = diagnostics_1.diagnostics.onProgress.subscribe(d => this.onProgress.notify(d));
        try {
            let reportFileName = this.getReportFileName();
            reports = await diagnostics_1.diagnostics.diagnose();
            osService_1.osService.writeFileSync(reportFileName, this.getReportAsHtml(reports));
            if (this.source === types_1.eCentralProcessSource.stabilityReport) {
                await (0, common_1.showItemInFolder)(reportFileName);
            }
        }
        catch (e) {
            logger_1.logger.warn(`${this.constructor.name}::doPerform failed`, types_2.CentralError.parse(e));
            result = {
                success: false, title: this.failedMessage, description: "", duration: 0
            };
        }
        finally {
            diagnostics_1.diagnostics.onDone.unsubscribeByID(onDoneId);
            diagnostics_1.diagnostics.onProgress.unsubscribeByID(onProgressId);
        }
        return result;
    }
    getReportFileName() {
        let folder = osService_1.osService.dumpPath;
        return osService_1.osService.concatPath(folder, `Stability Report ${(0, utils_1.dateFormat)(new Date(), centralSettings_1.centralSettings.dateOnlyISOFormat)}.html`);
    }
    reportToHtml(report, failed) {
        let className = "success";
        let currentReportHtml = "";
        let title;
        let result;
        for (let test of report.tests) {
            let testClassName = "success";
            if (!test.success) {
                className = testClassName = "failed";
            }
            title = test.title ? `<label>${test.title + ": "}</label>` : '';
            result = `<label class="${testClassName}">${test.result}</label>`;
            currentReportHtml += `<ul><li>${title}${result}</li></ul>`;
        }
        return `<details${failed ? " open" : ""}><summary class="${className}">${report.title}</summary>${currentReportHtml}</details>`;
    }
    getReportAsHtml(reports) {
        let failedContent = "";
        let successContent = "";
        for (let report of reports) {
            if (report.tests.some(r => !r.success)) {
                failedContent += this.reportToHtml(report, true);
            }
            else {
                successContent += this.reportToHtml(report, false);
            }
        }
        return `<html lang="en">
	<head title="Waves Central Stablity Report">
		<style>
			.success{ color: green; white-space: pre }
			.failed{ color: red; white-space: pre }
			summary{ cursor: pointer; }
			body{ font-weight: bold; }
		</style>
	</head>
	<body>
		${failedContent} 
		${successContent}
	</body>
</html>`;
    }
}
exports.DiagnosisReportProcess = DiagnosisReportProcess;
