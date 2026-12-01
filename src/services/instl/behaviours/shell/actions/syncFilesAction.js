"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SyncFilesAction = void 0;
const osService_1 = require("../../../../os/osService");
const baseOnlineAction_1 = require("./baseOnlineAction");
const common_1 = require("../../../common");
const promiseFactory_1 = require("../../../../async/promiseFactory");
const common_2 = require("../common");
class SyncFilesAction extends baseOnlineAction_1.BaseOnlineAction {
    constructor() {
        super(...arguments);
        this.command = "doit";
        this.runAsAdmin = false;
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.SCAN_PROCESSES_PATH, `syncFiles_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.SCAN_PROCESSES_PATH, `syncFiles_${this.id}.py`);
    }
    getIncludedFileNames() {
        return [(0, common_2.resolveDataFile)(`download_doit.yaml`)];
    }
    getInstlCommand(bufferFileName) {
        return (0, promiseFactory_1.resolve)(`"${(0, common_2.getInstlBinaryPath)(this.installEngine)}" ${this.command} --in "${this.inputFileName}" --out "${this.outputFileName}" --log "${bufferFileName}" --run `);
    }
}
exports.SyncFilesAction = SyncFilesAction;
