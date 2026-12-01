"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShutdownWlsAction = void 0;
const baseInstlAction_1 = require("./baseInstlAction");
const common_1 = require("../../../../../products/common");
const types_1 = require("../../../types");
const osService_1 = require("../../../../os/osService");
const common_2 = require("../../../common");
const instlActionFactory_1 = require("./instlActionFactory");
class ShutdownWlsAction extends baseInstlAction_1.BaseInstlAction {
    constructor(id) {
        super(id);
        this.command = "doit";
        this.runAsAdmin = false;
        this.repositoryMajorVersion = common_1.RepairProduct.version;
        this.installEngine = types_1.eInstallEngineType.latest;
        this.phase = instlActionFactory_1.eInstlActionPhase.shutdownWls;
        this.yaml.addConfiguration()
            .addUserInfo(true)
            .includeFiles(osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", `Shutdown-WLS.yaml`));
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_2.SHUTDOWN_WLS_PATH, `shutdown_wls_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_2.SHUTDOWN_WLS_PATH, `shutdown_wls_${this.id}.py`);
    }
}
exports.ShutdownWlsAction = ShutdownWlsAction;
