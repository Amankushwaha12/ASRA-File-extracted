"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainCreateSysInfo = void 0;
const types_1 = require("../../types");
const electronMainPromiseBridge_1 = require("../../../async/bridge/electronMainPromiseBridge");
const common_1 = require("../common");
const osService_1 = require("../../osService");
const types_2 = require("../../../types");
const logger_1 = require("../../../log/logger");
const shellProcess_1 = require("../../../externalProcess/shellProcess");
class ElectronMainCreateSysInfo {
    constructor() {
        this.createSysInfoBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.CREATE_SYS_INFO_REQUEST, _ => this.createSysInfo());
    }
    async createSysInfo() {
        let command;
        let fileName;
        if (osService_1.osService.osType === types_1.eOSType.mac) {
            fileName = osService_1.osService.concatPath(osService_1.osService.dumpPath, "SysInfo.spx");
            command = `system_profiler -detailLevel full -xml >"${fileName}"`;
        }
        else {
            fileName = osService_1.osService.concatPath(osService_1.osService.dumpPath, "SysInfo.nfo");
            command = `MsInfo32 /nfo "${fileName}"`;
        }
        try {
            if (osService_1.osService.existsSync(fileName) && !osService_1.osService.deleteSync(fileName)) {
                logger_1.logger.error(`${this.constructor.name}::createSysInfo could not remove previous file "${fileName}"`);
            }
            let stdout = await shellProcess_1.shellProcess.start(command);
            if (stdout) {
                logger_1.logger.info(`${this.constructor.name}::createSystemReport stdout`, stdout);
            }
        }
        catch (e) {
            let parsedError = types_2.CentralError.parse(e);
            if (osService_1.osService.existsSync(fileName)) {
                logger_1.logger.warn(`${this.constructor.name}::createSystemReport reported an error but the file exist ${fileName}`, parsedError.message);
            }
            else {
                logger_1.logger.error(`${this.constructor.name}::createSystemReport could not create system report`, parsedError.message);
            }
        }
        return osService_1.osService.existsSync(fileName);
    }
}
exports.ElectronMainCreateSysInfo = ElectronMainCreateSysInfo;
