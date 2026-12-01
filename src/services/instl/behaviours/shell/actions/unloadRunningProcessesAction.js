"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UnloadRunningProcessesAction = void 0;
const baseInstlAction_1 = require("./baseInstlAction");
const common_1 = require("../../../../../products/common");
const types_1 = require("../../../types");
const osService_1 = require("../../../../os/osService");
const common_2 = require("../../../common");
class UnloadRunningProcessesAction extends baseInstlAction_1.BaseInstlAction {
    constructor(id) {
        super(id);
        this.command = "doit";
        this.runAsAdmin = true;
        this.repositoryMajorVersion = common_1.RepairProduct.version;
        this.installEngine = types_1.eInstallEngineType.latest;
        this.preparatory = true;
        this.yaml.addConfiguration()
            .addUserInfo(true)
            .includeFiles(osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", `Unload-Running-Processes.yaml`));
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_2.COMPLETE_UNLOAD_PROCESSES_PATH, `unload_running_processes_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_2.COMPLETE_UNLOAD_PROCESSES_PATH, `unload_running_processes_${this.id}.py`);
    }
}
exports.UnloadRunningProcessesAction = UnloadRunningProcessesAction;
