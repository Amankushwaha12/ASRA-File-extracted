"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionFixerAction = void 0;
const baseInstlAction_1 = require("./baseInstlAction");
const types_1 = require("../../../types");
const osService_1 = require("../../../../os/osService");
const common_1 = require("../../../common");
const common_2 = require("../../../../../products/common");
const userSettings_1 = require("../../../../configuration/user/userSettings");
class PermissionFixerAction extends baseInstlAction_1.BaseInstlAction {
    constructor(id) {
        super(id);
        this.command = "doit";
        this.runAsAdmin = true;
        this.repositoryMajorVersion = common_2.RepairProduct.version;
        this.installEngine = types_1.eInstallEngineType.latest;
        this.yaml.addConfiguration()
            .addUserInfo(true)
            .includeFiles(osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", `prefix.yaml`))
            .repairInstrumentsDataFolderIfNeeded(userSettings_1.userSettings.installation.instrumentsDataFolder === userSettings_1.userSettings.defaults.installation.instrumentsDataFolder, userSettings_1.userSettings.installation.instrumentsDataFolder);
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.PERMISSION_FIXER_PATH, `permission-fixer_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.PERMISSION_FIXER_PATH, `permission-fixer_${this.id}.py`);
    }
}
exports.PermissionFixerAction = PermissionFixerAction;
