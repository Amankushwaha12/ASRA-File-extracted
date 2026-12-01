"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportVersionAction = void 0;
const osService_1 = require("../../../../os/osService");
const baseOnlineAction_1 = require("./baseOnlineAction");
const common_1 = require("../../../common");
const promiseFactory_1 = require("../../../../async/promiseFactory");
const common_2 = require("../common");
class ReportVersionAction extends baseOnlineAction_1.BaseOnlineAction {
    constructor(id, domainName, accessParameters, majorVersion) {
        super(id, domainName, accessParameters, majorVersion);
        this.command = "report-versions";
        this.runAsAdmin = false;
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.SCAN_PROCESSES_PATH, `${this.command}_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.SCAN_PROCESSES_PATH, `${this.command}_${this.id}.json`);
    }
    getIncludedFileNames() {
        return [(0, common_2.resolveDataFile)(`V${this.effectiveYamlFileVersion}-report-versions.yaml`)];
    }
    getInstlCommand(_bufferFileName) {
        return (0, promiseFactory_1.resolve)(`"${(0, common_2.getInstlBinaryPath)(this.installEngine)}" ${this.command} --in "${this.inputFileName}" --out "${this.outputFileName}"`);
    }
}
exports.ReportVersionAction = ReportVersionAction;
