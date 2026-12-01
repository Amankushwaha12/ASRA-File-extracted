"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LegacyInstallFromFolder = exports.LatestOfflineInstallAction = void 0;
const osService_1 = require("../../../../os/osService");
const types_1 = require("../../../types");
const types_2 = require("../../../../os/types");
const baseInstlAction_1 = require("./baseInstlAction");
const common_1 = require("../../../common");
const promiseFactory_1 = require("../../../../async/promiseFactory");
const common_2 = require("../common");
class BaseOfflineInstallAction extends baseInstlAction_1.BaseInstlAction {
    constructor(id, cacheDir, repositoryMajorVersion) {
        super(id);
        this.command = "copy";
        this.repositoryMajorVersion = repositoryMajorVersion;
        this.effectiveYamlFileVersion = (0, common_2.getEffectiveYamlFileVersion)(this.repositoryMajorVersion);
        this.yaml
            .forRepository(this.repositoryMajorVersion)
            .cacheDir(cacheDir)
            .includeFiles(...this.getIncludedFileNames())
            .addConfiguration()
            .addUserInfo((0, common_2.canExecuteActionAsAdmin)());
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.OFFLINE_PROCESSES_PATH, `copy-from-offline_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.OFFLINE_PROCESSES_PATH, `copy-from-offline_${this.id}.${this.getExecutableExt()}`);
    }
}
class LatestOfflineInstallAction extends BaseOfflineInstallAction {
    constructor(id, cacheDir, repositoryMajorVersion) {
        super(id, cacheDir, repositoryMajorVersion);
        this.runAsAdmin = (0, common_2.canExecuteActionAsAdmin)();
        this.installEngine = types_1.eInstallEngineType.latest;
    }
    getIncludedFileNames() {
        return [
            (0, common_2.resolveDataFile)(`V${this.effectiveYamlFileVersion}-offline-copy.yaml`)
        ];
    }
    getExecutableExt() {
        return "py";
    }
}
exports.LatestOfflineInstallAction = LatestOfflineInstallAction;
class LegacyInstallFromFolder extends BaseOfflineInstallAction {
    constructor(id, cacheDir, majorVersion) {
        super(id, cacheDir, majorVersion);
        this.runAsAdmin = true;
    }
    getExecutableExt() {
        return osService_1.osService.osType === types_2.eOSType.windows ? "bat" : "sh";
    }
    get installEngine() {
        return this.repositoryMajorVersion === 9 ? types_1.eInstallEngineType.legacyV9 : types_1.eInstallEngineType.legacyV10;
    }
    getIncludedFileNames() {
        return [
            osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", `V${this.effectiveYamlFileVersion}-legacy-offline-copy.yaml`)
        ];
    }
    getInstlCommand(bufferFileName) {
        return (0, promiseFactory_1.resolve)((0, common_2.getLegacyInstlCommandForInstlRunScript)(this.installEngine, this.command, this.inputFileName, this.outputFileName, bufferFileName));
    }
}
exports.LegacyInstallFromFolder = LegacyInstallFromFolder;
