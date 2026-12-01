"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseInstlAction = void 0;
const instlYaml_1 = require("../yaml/instlYaml");
const osService_1 = require("../../../../os/osService");
const promiseFactory_1 = require("../../../../async/promiseFactory");
const common_1 = require("../common");
class BaseInstlAction {
    constructor(id) {
        this._id = id;
        this.yaml = new instlYaml_1.InstlYaml().withID(id);
    }
    async createInputFile() {
        let dirName = osService_1.osService.extractDirectory(this.inputFileName);
        await osService_1.osService.makePath(dirName);
        return await this.yaml.saveToFile(this.inputFileName);
    }
    getInstlCommand(bufferFileName) {
        return (0, promiseFactory_1.resolve)(`"${(0, common_1.getInstlBinaryPath)(this.installEngine)}" ${this.command} --in "${this.inputFileName}" --out "${this.outputFileName}" --log "${bufferFileName}" --run`);
    }
    setInstrumentsDataFolderIfNeeded(condition, instrumentDataFolder) {
        return this.yaml.setInstrumentsDataFolderIfNeeded(condition, instrumentDataFolder);
    }
    repairInstrumentsDataFolderIfNeeded(condition, instrumentDataFolder) {
        return this.yaml.repairInstrumentsDataFolderIfNeeded(condition, instrumentDataFolder);
    }
    createShortcuts(createShortcuts) {
        return this.yaml.createShortcuts(createShortcuts);
    }
    forOS(targetOS) {
        return this.yaml.forOS(targetOS);
    }
    forOSNames(targetOS) {
        return this.yaml.forOSNames(targetOS);
    }
    setCentralInstallDir(installDir) {
        return this.yaml.setCentralInstallDir(installDir);
    }
    withProducts(productGuids) {
        return this.yaml.withProducts(productGuids);
    }
    setPostScriptFile(postScriptFile) {
        return this.yaml.setPostScriptFile(postScriptFile);
    }
    setExternalDataFolder() {
        this.yaml.setExternalDataFolder();
        return this;
    }
    useLessDownloadProcesses() {
        this.yaml.useLessDownloadProcesses();
        return this;
    }
    get id() {
        return this._id;
    }
}
exports.BaseInstlAction = BaseInstlAction;
