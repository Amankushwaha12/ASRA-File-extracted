"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VersionOrganizerAction = void 0;
const baseInstlAction_1 = require("./baseInstlAction");
const types_1 = require("../../../types");
const osService_1 = require("../../../../os/osService");
const common_1 = require("../../../common");
const promiseFactory_1 = require("../../../../async/promiseFactory");
const common_2 = require("../common");
const common_3 = require("../../../../../products/common");
class VersionOrganizerAction extends baseInstlAction_1.BaseInstlAction {
    constructor(id) {
        super(id);
        this.command = "versionManager";
        this.runAsAdmin = (0, common_2.canExecuteActionAsAdmin)();
        this.repositoryMajorVersion = common_3.CoexistFixerProduct.version;
        this.installEngine = types_1.eInstallEngineType.latest;
        this.yaml.addConfiguration().addUserInfo(true)
            .includeFiles(osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", `locations.yaml`));
    }
    get inputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.VERSION_MANAGER_PATH, `organizer_${this.id}.yaml`);
    }
    get inputScriptFileName() {
        return osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "data", "organizer.py");
    }
    get outputFileName() {
        return osService_1.osService.concatPath(osService_1.osService.dumpPath, common_1.VERSION_MANAGER_PATH, `version-manager_${this.id}.py`);
    }
    getInstlCommand(bufferFileName) {
        return (0, promiseFactory_1.resolve)(`"${(0, common_2.getInstlBinaryPath)(this.installEngine)}" exec --config-file "${this.inputFileName}" --in "${this.inputScriptFileName}" --out "${this.outputFileName}" --log "${bufferFileName}"`);
    }
}
exports.VersionOrganizerAction = VersionOrganizerAction;
