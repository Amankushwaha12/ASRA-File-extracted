"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnlineInstallAction = void 0;
const osService_1 = require("../../../../os/osService");
const baseOnlineAction_1 = require("./baseOnlineAction");
const common_1 = require("../../../common");
const common_2 = require("../common");
const instlActionFactory_1 = require("./instlActionFactory");
class OnlineInstallAction extends baseOnlineAction_1.BaseOnlineAction {
    constructor(id, domainName, accessParameters, repositoryMajorVersion, phase = instlActionFactory_1.eInstlActionPhase.none) {
        super(id, domainName, accessParameters, repositoryMajorVersion, phase);
        this.runAsAdmin = (0, common_2.canExecuteActionAsAdmin)();
        this.command = "synccopy";
        this.yaml.addDownloadSettings();
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.INSTALL_PROCESSES_PATH, `synccopy_${this.id}.yaml`);
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.INSTALL_PROCESSES_PATH, `synccopy_${this.id}.${OnlineInstallAction.sExecutableExt}`);
    }
    getIncludedFileNames() {
        return [(0, common_2.resolveDataFile)(`V${this.effectiveYamlFileVersion}-synccopy.yaml`)];
    }
}
exports.OnlineInstallAction = OnlineInstallAction;
OnlineInstallAction.sExecutableExt = "py";
