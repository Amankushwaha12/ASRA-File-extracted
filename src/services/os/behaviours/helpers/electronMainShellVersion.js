"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainShellVersion = void 0;
const types_1 = require("../../types");
const types_2 = require("../../../version/types");
const electronMainPromiseBridge_1 = require("../../../async/bridge/electronMainPromiseBridge");
const common_1 = require("../common");
const common_2 = require("../../../version/common");
const logger_1 = require("../../../log/logger");
const types_3 = require("../../../types");
const shellProcess_1 = require("../../../externalProcess/shellProcess");
const osService_1 = require("../../osService");
class ElectronMainShellVersion {
    constructor() {
        this.shellVersion = new types_2.Version(0, 0, 0, 0);
        this.getShellVersionBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.GET_SHELL_VERSION_REQUEST, () => this.getShellVersion());
    }
    async getShellVersion() {
        if (this.shellVersion.major > 0) {
            return this.shellVersion;
        }
        try {
            let parser;
            let command;
            if (osService_1.osService.osType === types_1.eOSType.mac) {
                command = "sh --version";
                parser = s => /\d+\.\d+\.\d+/.exec(s)?.[0] ?? "";
            }
            else {
                command = `powershell -command "&{'{0}.{1}' -f $PSVersionTable.PSVersion.Major, $PSVersionTable.PSVersion.Minor}"`;
                parser = s => /\d+\.\d+/.exec(s)?.[0] ?? "";
            }
            let versionStr = parser(await shellProcess_1.shellProcess.start(command));
            if (versionStr?.length > 0) {
                this.shellVersion = (0, common_2.extractVersionFromString)(versionStr);
            }
        }
        catch (e) {
            logger_1.logger.error("ElectronMainShellVersion::getVersion failed", types_3.CentralError.parse(e));
        }
        return this.shellVersion;
    }
}
exports.ElectronMainShellVersion = ElectronMainShellVersion;
