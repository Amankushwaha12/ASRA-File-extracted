"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CreateInstallerCopyAction = exports.CreateInstallerSyncAction = exports.BaseCreateInstallerAction = void 0;
const osService_1 = require("../../../../os/osService");
const baseOnlineAction_1 = require("./baseOnlineAction");
const common_1 = require("../../../common");
const common_2 = require("../common");
const instlActionFactory_1 = require("./instlActionFactory");
class BaseCreateInstallerAction extends baseOnlineAction_1.BaseOnlineAction {
    constructor(id, domainName, cacheDir, accessParameters, repositoryMajorVersion, phase = instlActionFactory_1.eInstlActionPhase.none) {
        super(id, domainName, accessParameters, repositoryMajorVersion, phase);
        this.runAsAdmin = (0, common_2.canExecuteActionAsAdmin)();
        this.yaml.cacheDir(cacheDir)
            .addDownloadSettings();
    }
    getExecutableExt() {
        return "py";
    }
}
exports.BaseCreateInstallerAction = BaseCreateInstallerAction;
class CreateInstallerSyncAction extends BaseCreateInstallerAction {
    constructor() {
        super(...arguments);
        this.command = "sync";
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.CREATE_PROCESSES_PATH, `sync-for-offline_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.CREATE_PROCESSES_PATH, `sync-for-offline_${this.id}.${this.getExecutableExt()}`);
    }
    getIncludedFileNames() {
        return [(0, common_2.resolveDataFile)(`V${this.effectiveYamlFileVersion}-sync-for-offline.yaml`)];
    }
}
exports.CreateInstallerSyncAction = CreateInstallerSyncAction;
class CreateInstallerCopyAction extends BaseCreateInstallerAction {
    constructor() {
        super(...arguments);
        this.command = "copy";
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.CREATE_PROCESSES_PATH, `copy-to-folder_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.CREATE_PROCESSES_PATH, `copy-to-folder_${this.id}.${this.getExecutableExt()}`);
    }
    getIncludedFileNames() {
        return [
            (0, common_2.resolveDataFile)(`V${this.effectiveYamlFileVersion}-sync-for-offline.yaml`)
        ];
    }
}
exports.CreateInstallerCopyAction = CreateInstallerCopyAction;
