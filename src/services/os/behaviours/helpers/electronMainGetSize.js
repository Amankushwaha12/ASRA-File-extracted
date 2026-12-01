"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainGetSize = void 0;
const types_1 = require("../../types");
const electronMainPromiseBridge_1 = require("../../../async/bridge/electronMainPromiseBridge");
const common_1 = require("../common");
const osService_1 = require("../../osService");
const shellProcess_1 = require("../../../externalProcess/shellProcess");
const logger_1 = require("../../../log/logger");
class ElectronMainGetSize {
    constructor() {
        this.getSizeRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.GET_SIZE_REQUEST, (_, path) => this.getSizeGB(path));
    }
    async getSizeGB(path) {
        let result = 0;
        try {
            let command = osService_1.osService.osType === types_1.eOSType.mac
                ? `du -sm "${path}" | cut -f1`
                : `powershell.exe -noLogo -command "ls -r \\"${path}\\" | measure -s Length | Select -ExpandProperty Sum"`;
            let units = osService_1.osService.osType === types_1.eOSType.mac ? 1024 : (2 ** 30);
            let value = Number.parseInt(await shellProcess_1.shellProcess.start(command));
            result = isNaN(value) ? result : value / units;
        }
        catch (e) {
            logger_1.logger.error("MacGetSize::getSizeGB failed to get size", path);
        }
        return result;
    }
}
exports.ElectronMainGetSize = ElectronMainGetSize;
