"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainSystemMetadata = void 0;
const os_1 = require("os");
const electronMainPromiseBridge_1 = require("../../../async/bridge/electronMainPromiseBridge");
const common_1 = require("../common");
const logger_1 = require("../../../log/logger");
const promiseFactory_1 = require("../../../async/promiseFactory");
const shellProcess_1 = require("../../../externalProcess/shellProcess");
const types_1 = require("../../../types");
const osService_1 = require("../../osService");
const CONSOLE_ENV_VARIABLE = "JEX_HOST_TYPE";
const VENUE_ENV_VALUE = "venue";
const AIO_ENV_VALUE = "aio";
class ElectronMainSystemMetadata {
    constructor() {
        this.isMetalFrameworkSupported = false;
        this.isAWSCloud = false;
        this.isGCPCloud = false;
        this.cpuModel = (0, os_1.cpus)()?.[0]?.model || "Unknown CPU";
        this.isVenue = ElectronMainSystemMetadata.isVenue();
        this.isAIO = ElectronMainSystemMetadata.isAio();
        ElectronMainSystemMetadata.isMetalSupported().then(isMetalSupported => {
            this.isMetalFrameworkSupported = isMetalSupported;
        });
        ElectronMainSystemMetadata.isAWSCloud().then(isAWSCloud => {
            if (isAWSCloud) {
                logger_1.logger.warn(`${this.constructor.name}:: isAWSCloud = true`);
                this.isAWSCloud = isAWSCloud;
            }
            else {
                logger_1.logger.warn(`${this.constructor.name}:: isAWSCloud = false`);
            }
        });
        ElectronMainSystemMetadata.isGCPCloud().then(isGCPCloud => {
            if (isGCPCloud) {
                logger_1.logger.warn(`${this.constructor.name}:: isGCPCloud = true`);
                this.isGCPCloud = isGCPCloud;
            }
            else {
                logger_1.logger.warn(`${this.constructor.name}:: isGCPCloud = false`);
            }
        });
        this.getMetadataRequestBridge = new electronMainPromiseBridge_1.ElectronMainPromiseBridge(common_1.GET_SYSTEM_METADATA_REQUEST, () => (0, promiseFactory_1.resolve)({
            cpuModel: this.cpuModel,
            isMetalFrameworkSupported: this.isMetalFrameworkSupported,
            isVenue: this.isVenue,
            isAIO: this.isAIO,
            isAWSCloud: this.isAWSCloud,
            isGCPCloud: this.isGCPCloud
        }));
    }
    static async create() {
        return new ElectronMainSystemMetadata();
    }
    static async isAWSCloud() {
        let result = false;
        if (process.platform === common_1.NODE_WIN_PROCESS_PLATFORM) {
            try {
                const parseOutput = (output) => {
                    try {
                        if (!!JSON.parse(output)?.accountId) {
                            return Promise.resolve(true);
                        }
                    }
                    catch (e) {
                    }
                    return Promise.reject("Not a server");
                };
                let imdSv1 = shellProcess_1.shellProcess.start("powershell.exe (Invoke-WebRequest -UseBasicParsing http://169.254.169.254/latest/dynamic/instance-identity/document).Content")
                    .then(parseOutput);
                let imdSv2 = shellProcess_1.shellProcess.start(`powershell.exe -c "$ErrorActionPreference='Stop';[string]$token = (Invoke-WebRequest -Method Put -Headers @{'X-aws-ec2-metadata-token-ttl-seconds' = '21600'} http://169.254.169.254/latest/api/token).Content;(Invoke-WebRequest -Headers @{'X-aws-ec2-metadata-token' = $Token} http://169.254.169.254/latest/dynamic/instance-identity/document).Content"`)
                    .then(parseOutput);
                let imdSv3 = shellProcess_1.shellProcess.start(`powershell.exe -Command "& {$ErrorActionPreference='Stop';[string]$token = (Invoke-WebRequest -Method Put -Headers @{'X-aws-ec2-metadata-token-ttl-seconds' = '21600'} -UseBasicParsing http://169.254.169.254/latest/api/token).Content;(Invoke-WebRequest -Headers @{'X-aws-ec2-metadata-token' = $token} -UseBasicParsing http://169.254.169.254/latest/dynamic/instance-identity/document).Content}"`)
                    .then(parseOutput);
                result = await Promise.any([imdSv1, imdSv2, imdSv3]).catch(() => false);
            }
            catch (e) {
                let parsedError = types_1.CentralError.parse(e);
                logger_1.logger.verbose("ElectronMainSystemMetadata::isAWSCloud failed to run", parsedError.message);
            }
        }
        return result;
    }
    static async isGCPCloud() {
        let result = false;
        if (process.platform === common_1.NODE_WIN_PROCESS_PLATFORM) {
            try {
                const isRunningOnGCP = async () => {
                    try {
                        let stdout = await shellProcess_1.shellProcess.start("wmic computersystem get model,manufacturer /value");
                        let lines = stdout.split(osService_1.osService.newLineSeparator);
                        let configuration = { model: "", manufacturer: "" };
                        for (let line of lines) {
                            if (line.includes("Manufacturer")) {
                                configuration.manufacturer = line.split("=")[1].replaceAll("\r", "");
                            }
                            else if (line.includes("Model")) {
                                configuration.model = line.split("=")[1].replaceAll("\r", "");
                            }
                        }
                        logger_1.logger.log(`Machine Configuration: Manufacturer:${configuration.manufacturer}, Model:${configuration.model}`);
                        return configuration.model === "Google Compute Engine" && configuration.manufacturer === "Google";
                    }
                    catch (error) {
                        return false;
                    }
                };
                return isRunningOnGCP();
            }
            catch (e) {
                let parsedError = types_1.CentralError.parse(e);
                logger_1.logger.verbose("ElectronMainSystemMetadata::isGCPCloud failed to run", parsedError.message);
            }
        }
        return result;
    }
    static isVenue() {
        return process.platform === common_1.NODE_WIN_PROCESS_PLATFORM && (process.env[CONSOLE_ENV_VARIABLE]?.toLowerCase() || "") === VENUE_ENV_VALUE;
    }
    static isAio() {
        return process.platform === common_1.NODE_WIN_PROCESS_PLATFORM && (process.env[CONSOLE_ENV_VARIABLE]?.toLowerCase() || "") === AIO_ENV_VALUE;
    }
    static async isMetalSupported() {
        let result = false;
        if (process.platform === common_1.NODE_MAC_PROCESS_PLATFORM) {
            try {
                let output = await shellProcess_1.shellProcess.start("system_profiler SPDisplaysDataType | grep Metal");
                if (output.match(/Metal\s*:\s*Supported/i)) {
                    result = true;
                }
            }
            catch (e) {
                logger_1.logger.warn("ElectronMainSystemMetadata::isMetalSupported could not detect Metal support feature");
            }
        }
        return result;
    }
}
exports.ElectronMainSystemMetadata = ElectronMainSystemMetadata;
