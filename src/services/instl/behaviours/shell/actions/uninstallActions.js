"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyUninstallAction = exports.LatestUninstallAction = void 0;
const osService_1 = require("../../../../os/osService");
const types_1 = require("../../../types");
const baseInstlAction_1 = require("./baseInstlAction");
const types_2 = require("../../../../os/types");
const common_1 = require("../../../common");
const common_2 = require("../common");
const centralSettings_1 = require("../../../../configuration/central/centralSettings");
const promiseFactory_1 = require("../../../../async/promiseFactory");
class BaseUninstallAction extends baseInstlAction_1.BaseInstlAction {
    constructor(id, repositoryMajorVersion) {
        super(id);
        this.runAsAdmin = true;
        this.command = "uninstall";
        this.repositoryMajorVersion = repositoryMajorVersion;
        this.effectiveYamlFileVersion = (0, common_2.getEffectiveYamlFileVersion)(this.repositoryMajorVersion);
        this.yaml
            .forRepository(this.repositoryMajorVersion)
            .includeFiles(...this.getIncludedFileNames())
            .addConfiguration()
            .addUserInfo((0, common_2.canExecuteActionAsAdmin)());
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.UNINSTALL_PROCESSES_PATH, `uninstall_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.UNINSTALL_PROCESSES_PATH, `uninstall_${this.id}.${this.getExecutableExt()}`);
    }
    getIncludedFileNames() {
        return [
            (0, common_2.resolveDataFile)(`V${this.effectiveYamlFileVersion}-uninstall.yaml`)
        ];
    }
}
class LatestUninstallAction extends BaseUninstallAction {
    constructor() {
        super(...arguments);
        this.installEngine = types_1.eInstallEngineType.latest;
    }
    getExecutableExt() {
        return "py";
    }
}
exports.LatestUninstallAction = LatestUninstallAction;
class LegacyUninstallAction extends BaseUninstallAction {
    constructor(id, majorVersion) {
        super(id, majorVersion);
    }
    getExecutableExt() {
        return osService_1.osService.osType === types_2.eOSType.windows ? "bat" : "sh";
    }
    get installEngine() {
        return this.repositoryMajorVersion === centralSettings_1.centralSettings.centralOneRepository ? types_1.eInstallEngineType.legacyV9 : types_1.eInstallEngineType.legacyV10;
    }
    getInstlCommand(bufferFileName) {
        return (0, promiseFactory_1.resolve)((0, common_2.getLegacyInstlCommandForInstlRunScript)(this.installEngine, this.command, this.inputFileName, this.outputFileName, bufferFileName));
    }
}
exports.LegacyUninstallAction = LegacyUninstallAction;
