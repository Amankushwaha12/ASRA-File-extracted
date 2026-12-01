"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChainedInstlActions = void 0;
const baseInstlAction_1 = require("./baseInstlAction");
const types_1 = require("../../../types");
const promiseFactory_1 = require("../../../../async/promiseFactory");
const osService_1 = require("../../../../os/osService");
const common_1 = require("../common");
class ChainedInstlActions extends baseInstlAction_1.BaseInstlAction {
    constructor(...baseActions) {
        super((0, common_1.getActionID)(0));
        this.baseActions = baseActions;
        this.primary = baseActions.find(action => !action.preparatory);
    }
    get command() {
        return this.primary.command ?? "chain";
    }
    get runAsAdmin() {
        return this.baseActions.some(b => b.runAsAdmin && !b.preparatory);
    }
    get installEngine() {
        return this.primary.installEngine ?? types_1.eInstallEngineType.latest;
    }
    get inputFileName() {
        return this.primary.inputFileName ?? `${this.command}.in`;
    }
    get outputFileName() {
        return this.primary.outputFileName ?? `${this.command}.out`;
    }
    get repositoryMajorVersion() {
        return this.primary.repositoryMajorVersion ?? 0;
    }
    async getInstlCommand(bufferFileName) {
        let commands = await (0, promiseFactory_1.whenAll)(this.baseActions.map(b => b.getInstlCommand(bufferFileName)));
        return commands.join(ChainedInstlActions.injectAdvancePhase(bufferFileName));
    }
    async createInputFile() {
        let s = await (0, promiseFactory_1.whenAll)(this.baseActions.map(b => b.createInputFile()));
        return !s ? "" : s[0];
    }
    static injectAdvancePhase(bufferFileName) {
        return `${osService_1.osService.newLineSeparator}echo "${common_1.END_OF_PHASE_ENTRY}" >> "${bufferFileName}"${osService_1.osService.newLineSeparator}`;
    }
}
exports.ChainedInstlActions = ChainedInstlActions;
