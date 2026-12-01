"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseOnlineAction = void 0;
const types_1 = require("../../../types");
const appInformationService_1 = require("../../../../appInformation/appInformationService");
const baseInstlAction_1 = require("./baseInstlAction");
const InstlWrapper_1 = require("../../../InstlWrapper");
const common_1 = require("../common");
const common_2 = require("../../../common");
const instlActionFactory_1 = require("./instlActionFactory");
class BaseOnlineAction extends baseInstlAction_1.BaseInstlAction {
    constructor(id, domainName, accessParameters, repositoryMajorVersion, phase = instlActionFactory_1.eInstlActionPhase.none) {
        super(id);
        this.installEngine = types_1.eInstallEngineType.latest;
        this.repositoryMajorVersion = repositoryMajorVersion;
        this.effectiveYamlFileVersion = (0, common_1.getEffectiveYamlFileVersion)(this.repositoryMajorVersion);
        this.phase = phase;
        let repo = InstlWrapper_1.instlWrapper.getRepoRev(repositoryMajorVersion);
        if (repo === common_2.LATEST_REPO_REV) {
            repo = InstlWrapper_1.instlWrapper.getLatestRepoRev(repositoryMajorVersion);
        }
        this.yaml.forRepository(this.repositoryMajorVersion)
            .addAccessParams(accessParameters, repo)
            .addNetworkSettings()
            .includeFiles(...this.getIncludedFileNames())
            .addConfiguration()
            .addUserInfo((0, common_1.canExecuteActionAsAdmin)())
            .addCustomHeaders([`${domainName}:${JSON.stringify({
                "Client-Name": appInformationService_1.appInformationService.name
            })}`]);
    }
}
exports.BaseOnlineAction = BaseOnlineAction;
