"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestInstlAction = void 0;
const baseInstlAction_1 = require("./baseInstlAction");
const types_1 = require("../../../types");
const osService_1 = require("../../../../os/osService");
const common_1 = require("../../../common");
const common_2 = require("../../../../../products/common");
class TestInstlAction extends baseInstlAction_1.BaseInstlAction {
    constructor(id, dir) {
        super(id);
        this.command = "doit";
        this.runAsAdmin = false;
        this.repositoryMajorVersion = common_2.RepairProduct.version;
        this.installEngine = types_1.eInstallEngineType.latest;
        this.yaml.addConfiguration()
            .cacheDir(dir)
            .includeFiles(osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", `testInstl.yaml`));
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.TEST_INSTL_PATH, `test_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.TEST_INSTL_PATH, `testInstl_${this.id}.py`);
    }
}
exports.TestInstlAction = TestInstlAction;
