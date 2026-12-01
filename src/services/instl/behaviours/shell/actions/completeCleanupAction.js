"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompleteCleanupAction = void 0;
const baseInstlAction_1 = require("./baseInstlAction");
const types_1 = require("../../../types");
const osService_1 = require("../../../../os/osService");
const common_1 = require("../../../common");
const common_2 = require("../../../../../products/common");
class CompleteCleanupAction extends baseInstlAction_1.BaseInstlAction {
    constructor(id) {
        super(id);
        this.command = "doit";
        this.runAsAdmin = true;
        this.repositoryMajorVersion = common_2.RepairProduct.version;
        this.installEngine = types_1.eInstallEngineType.latest;
        this.yaml.addConfiguration()
            .addUserInfo(true)
            .includeFiles(osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", `cleanup.yaml`));
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.COMPLETE_CLEANUP_PATH, `cleanup_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.COMPLETE_CLEANUP_PATH, `cleanup_${this.id}.py`);
    }
}
exports.CompleteCleanupAction = CompleteCleanupAction;
