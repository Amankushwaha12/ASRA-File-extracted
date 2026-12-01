"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShellWle = void 0;
const lodash_1 = require("lodash");
const fast_xml_parser_1 = require("fast-xml-parser");
const he_1 = require("he");
const types_1 = require("../../../products/types");
const logger_1 = require("../../log/logger");
const osService_1 = require("../../os/osService");
const promiseFactory_1 = require("../../async/promiseFactory");
const product_1 = require("../../../products/product");
const types_2 = require("../../os/types");
const utils_1 = require("../../utils");
const common_1 = require("../../../session/common");
const common_2 = require("../../version/common");
const common_3 = require("../../../products/common");
const devicesService_1 = require("../../devices/devicesService");
const types_3 = require("../../devices/types");
const types_4 = require("../../types");
const shellProcess_1 = require("../../externalProcess/shellProcess");
const decorators_1 = require("../../decorators/decorators");
const session_1 = require("../../../session/session");
const types_5 = require("../../../session/behaviours/types");
const types_6 = require("../../configuration/central/types");
const WLE_BUNDLE_NAME = "WavesLicenseEngine.bundle";
const WLE_NOT_WRITABLE = "no";
const FAILSAFE_WLE_DEVICE_PARSER = /(.+?)\s+(comp|key|cloud)\s+"(.+?)"\s+"(.+?)"\s+"(.+?)"\s*(.*)$/i;
const FAILSAFE_PROPERTY_COUNT = 5;
const FAILSAFE_WLE_WRITABLE_PARSER = /(writable|read-only)/i;
const FAILSAFE_WLE_OLD_DEVICE_ID_PARSER = /\[(.+?)]/;
const WLE_COMMANDS_TIMEOUT_MS = 20000;
const WLE_COMMANDS_LONG_TIMEOUT_MS = WLE_COMMANDS_TIMEOUT_MS * 2;
const WLE_ARRAY_NODES_REGEX = /^License$|^Bundle$|^Platform$/;
const HTTP_RESULT_REGEX = /m_http_response==([0-9]+)/;
const HTTP_CODE_SUCCESS_REGEX = /2[0-9]+/;
class ShellWle {
    constructor(wleLocation, installWleBehaviour) {
        this.singleLicensesBundleName = "Single Plugins";
        this.useFailSafe = false;
        this.wleBinaryPath = this.getWleExecutablePath(osService_1.osService.concatPath(wleLocation, WLE_BUNDLE_NAME));
        this.installWleBehaviour = installWleBehaviour;
        if (osService_1.osService.osType === types_2.eOSType.windows) {
            this.wleBinaryPath += ".exe";
        }
    }
    getWleExecutablePath(bundlePath) {
        return osService_1.osService.concatPath(bundlePath, "Contents", osService_1.osService.osType === types_2.eOSType.mac ? "MacOS" : "Win64", "exec", "wle");
    }
    static outputLog() {
        return `--log "${osService_1.osService.dumpPath}"`;
    }
    static outputLogAsArray() {
        return ["--log", osService_1.osService.dumpPath];
    }
    getWleBinaryPath() {
        return this.wleBinaryPath;
    }
    async getDevicesHelper(deviceID) {
        let source = [];
        if (!this.useFailSafe) {
            source = (0, utils_1.tryParse)(await shellProcess_1.shellProcess.start(`"${this.wleBinaryPath}" devices --report-writable --report-old-id --format=json ${deviceID ? "--device " + deviceID : ""} ${ShellWle.outputLog()}`)) || [];
        }
        if (!source || source.length === 0) {
            logger_1.logger.warn("ShellWle::getDevicesHelper has returned with no valid devices, will resort to using non-json method");
            this.useFailSafe = true;
            source = await this.getDevicesHelperFailSafe(deviceID);
        }
        if (!source) {
            logger_1.logger.critical("ShellWle::getDevicesHelper there are no valid devices");
            return [];
        }
        return source.map(device => {
            return {
                id: device.device_id,
                name: device.device_name,
                nickname: devicesService_1.devicesService.sanitizeDeviceName(device.device_name),
                path: device.device_path,
                type: (0, common_1.stringToDeviceType)(device.device_type),
                licenseLocation: device.license_folder_path,
                status: device.is_writable === WLE_NOT_WRITABLE ? types_3.eDeviceStatus.readonly : types_3.eDeviceStatus.normal,
                oldDeviceID: device.old_device_id || undefined
            };
        });
    }
    async getDevicesHelperFailSafe(deviceID) {
        let result = [];
        try {
            let process = shellProcess_1.shellProcess.live(this.wleBinaryPath, s => (0, utils_1.stringToLinesWithoutBlank)(s), "devices", "--report-writable", "--report-old-id", deviceID ? `--device ${deviceID}` : "", ShellWle.outputLog());
            let devicesAsLines = (await process.result).reduce((acc, s) => acc.concat(...s), []);
            for (let line of devicesAsLines) {
                let matches = FAILSAFE_WLE_DEVICE_PARSER.exec(line);
                if (matches && matches.length > FAILSAFE_PROPERTY_COUNT) {
                    let optionalColumns = matches[6] ?? "";
                    result.push({
                        device_id: matches[1],
                        device_type: matches[2],
                        device_name: matches[3],
                        device_path: matches[4],
                        license_folder_path: matches[5],
                        is_writable: FAILSAFE_WLE_WRITABLE_PARSER.exec(optionalColumns)?.[1] ?? "writable",
                        old_device_id: FAILSAFE_WLE_OLD_DEVICE_ID_PARSER.exec(optionalColumns)?.[1]
                    });
                }
                else {
                    logger_1.logger.warn("ShellWle::getDevicesHelperFailSafe could not parse this output:", line);
                }
            }
        }
        catch (e) {
            let parsedError = types_4.CentralError.parse(e);
            logger_1.logger.error("ShellWle::getDevicesHelperFailSafe failed", parsedError);
        }
        return result;
    }
    async getLicenseFiles() {
        let process = shellProcess_1.shellProcess.live(this.wleBinaryPath, s => (0, utils_1.stringToLinesWithoutBlank)(s), "files", ...ShellWle.outputLogAsArray());
        let licenseFileNames = (0, lodash_1.flattenDeep)(await process.result);
        logger_1.logger.verbose("ShellWle::getLicenseFiles license files found", licenseFileNames);
        return await (0, promiseFactory_1.whenAll)(licenseFileNames.map(licenseFileName => this.readLicenseFile(licenseFileName)));
    }
    wleFileToSessionLicenseFile(wleLicenseFile) {
        let licenseFile = wleLicenseFile.LicenseFile;
        let deviceType = (0, common_1.stringToDeviceType)(licenseFile.FileDesc.DeviceType);
        let clientName = licenseFile.FileDesc.ClientName;
        let licenseFileProducts = this.wleFileBundlesToProducts(licenseFile.FileDesc.DeviceID, deviceType, licenseFile.FileDesc.ClientID, licenseFile.Licenses.Bundle, clientName);
        return {
            userGuid: licenseFile.FileDesc.ClientID,
            deviceID: licenseFile.FileDesc.DeviceID,
            deviceName: licenseFile.FileDesc.DeviceName,
            deviceType,
            products: licenseFileProducts
        };
    }
    wleFileBundlesToProducts(deviceID, deviceType, userGuid, bundles, clientName) {
        let result = [];
        let date = (0, utils_1.getDatePartOnly)(new Date());
        for (let bundle of bundles ?? []) {
            if (bundle.BundleName === this.singleLicensesBundleName) {
                for (let singlePlugin of bundle.License) {
                    let licenseVersion = (0, common_2.extractVersionFromString)(singlePlugin.Version);
                    let product = new product_1.Product(singlePlugin.DisplayName, licenseVersion.major);
                    let expiration = ShellWle.parseDate(singlePlugin.Expiration);
                    product.productSource = types_1.eProductSource.psLocal;
                    product.availability = types_1.eAvailability.external;
                    product.licenses.push({
                        id: Number(singlePlugin.LicenseID),
                        licensedVersion: licenseVersion,
                        guid: singlePlugin.LicenseGUID,
                        licenseType: singlePlugin.Type,
                        expiration: expiration,
                        expirationDays: 0,
                        isExpired: expiration < date,
                        existOnDisk: true,
                        deviceID: deviceID,
                        deviceType: deviceType,
                        userGuid: userGuid,
                        serialNumber: "",
                        isRecoverable: false,
                        isFixed: false,
                        isSbs: product.sbsTierType !== types_6.eSubscriptionTier.none,
                        nonManageable: false,
                        clientName: clientName,
                        isApplication: product.isApplication,
                        isSGApplication: product.isSGApplication,
                        autoRenews: false,
                        renewDate: null,
                        canBeActivated: false,
                        versionID: 0,
                        warrantyEndDate: null
                    });
                    if (singlePlugin.TypeLessProduct) {
                        product.imageFileName = singlePlugin.TypeLessProduct.ImageFileName;
                        product.keys.typeLessProductID = Number(singlePlugin.TypeLessProduct.TypeLessProductId);
                    }
                    result.push(product);
                }
            }
            else {
                let licensedVersion = (0, common_2.extractVersionFromString)(bundle.BundleVersion);
                let product = new product_1.Product(bundle.BundleName, licensedVersion.major);
                let expiration = ShellWle.parseDate(bundle.BundleExpiration);
                product.availability = types_1.eAvailability.external;
                product.licenses.push({
                    id: Number(bundle.BundleID),
                    licensedVersion: licensedVersion,
                    guid: "",
                    licenseType: bundle.BundleType,
                    expiration: expiration,
                    expirationDays: 0,
                    isExpired: expiration < date,
                    existOnDisk: true,
                    deviceID: deviceID,
                    deviceType: deviceType,
                    userGuid: userGuid,
                    serialNumber: "",
                    isRecoverable: false,
                    isFixed: false,
                    isSbs: product.sbsTierType !== types_6.eSubscriptionTier.none,
                    nonManageable: false,
                    clientName: clientName,
                    isApplication: product.isApplication,
                    isSGApplication: product.isSGApplication,
                    autoRenews: false,
                    renewDate: null,
                    canBeActivated: false,
                    versionID: 0,
                    warrantyEndDate: null
                });
                if (bundle.TypeLessProduct) {
                    product.imageFileName = bundle.TypeLessProduct.ImageFileName;
                    product.keys.typeLessProductID = Number(bundle.TypeLessProduct.TypeLessProductId);
                }
                result.push(product);
            }
        }
        return result;
    }
    async readLicenseFile(filePath) {
        let exists = await osService_1.osService.exists(filePath);
        if (!exists) {
            return (0, promiseFactory_1.reject)("ShellWle::readLicenseFile file does not exists");
        }
        let fileContent = await osService_1.osService.readFile(filePath);
        let wleFileContainer = new fast_xml_parser_1.XMLParser({
            isArray: t => WLE_ARRAY_NODES_REGEX.test(t),
            parseTagValue: false,
            tagValueProcessor: (_tag, val) => (0, he_1.decode)(val)
        }).parse(fileContent);
        return this.wleFileToSessionLicenseFile(wleFileContainer);
    }
    async getVersionHelper(wleBinaryPath) {
        return (0, common_2.extractVersionFromString)(await shellProcess_1.shellProcess.start(`"${wleBinaryPath}" version ${ShellWle.outputLog()}`));
    }
    async getVersion(wlePath) {
        return this.getVersionHelper(wlePath ? this.getWleExecutablePath(wlePath) : this.wleBinaryPath);
    }
    getDevices() {
        return this.getDevicesHelper();
    }
    async getDevice(id) {
        let devices = await this.getDevicesHelper(id);
        return devices[0];
    }
    async sync(userGuid, devices) {
        let args = ["sync"];
        if (userGuid) {
            args.push("--user", userGuid);
        }
        if (devices && devices.length > 0) {
            if (devices.length > 1) {
                let syncResults = [];
                logger_1.logger.info("ShellWle::sync was called with multiple devices", ...devices.map(d => d.id), "it will be executed once again per each device");
                for (const device of devices) {
                    syncResults.push(await this.sync(userGuid, [device]));
                }
                return syncResults;
            }
            else {
                args.push("--device", devices[0].id);
            }
        }
        let process = shellProcess_1.shellProcess.live(this.wleBinaryPath, s => s, ...args, ...ShellWle.outputLogAsArray());
        let syncResult = await process.result;
        logger_1.logger.verbose("ShellWle::sync called sync", ...args, "result=", ...syncResult);
        return syncResult;
    }
    static parseDate(dateStr) {
        let result = common_3.NEVER_EXPIRED_DATE;
        if (dateStr && dateStr.length >= 8) {
            try {
                result = new Date(`${dateStr.substring(0, 4)} ${dateStr.substring(4, 6)} ${dateStr.substring(6, 8)}`);
            }
            catch {
            }
        }
        return result;
    }
    static async replaceMacrosInTemplate(text, mainDevice) {
        let result = text;
        let consent = session_1.session.currentUserDetails?.consentType ?? types_5.eConsentType.privacyApproved;
        let date = new Date();
        date.setDate(date.getDate() + 30);
        const replacements = {
            DEVICE_ID: mainDevice.id,
            CLIENT_ID: session_1.session.currentUserGuid,
            DEVICE_TYPE: 'comp',
            DEVICE_NAME: mainDevice.name,
            TODAY: (0, utils_1.dateFormat)(new Date(), "yyyymmdd"),
            MONTH_AHEAD: (0, utils_1.dateFormat)(date, "yyyymmdd"),
            CONSENT: consent.toString()
        };
        for (const key in replacements) {
            if (replacements.hasOwnProperty(key)) {
                result = result.replace(`\$\{${key}\}`, replacements[key]);
            }
        }
        return result;
    }
    async createBlankWleFile(userGuid, devices) {
        const wleTemplateFilePath = osService_1.osService.concatPath(osService_1.osService.appPath, "res", "data", "wle.tmplt");
        const compDevices = (devices.filter((device) => device.type === types_3.eDeviceType.computer));
        logger_1.logger.info("ShellWle::createBlankWleFile beginning");
        if (compDevices.length) {
            let wleDefaultText = await ShellWle.replaceMacrosInTemplate(osService_1.osService.readFileSync(wleTemplateFilePath), compDevices[0]);
            let wleFileName = osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Licenses", "last.lgn");
            osService_1.osService.writeFileSync(wleFileName, wleDefaultText);
            osService_1.osService.makeWritable(wleFileName);
        }
        logger_1.logger.info("ShellWle::createBlankWleFile completed successfully");
    }
    getWleResponse(output) {
        let response = { success: false, httpCode: -1 };
        const match = HTTP_RESULT_REGEX.exec(output.join("\n"));
        if (!!match) {
            response.success = HTTP_CODE_SUCCESS_REGEX.test(match[1]);
            response.httpCode = parseInt(match[1]);
        }
        return response;
    }
    isWleInstalled() {
        return this.installWleBehaviour.isWleInstalled();
    }
    async shouldInstallWle() {
        return this.installWleBehaviour.shouldInstallWle();
    }
    async installOrUpdateWle() {
        return this.installWleBehaviour.installOrUpdateWle();
    }
}
exports.ShellWle = ShellWle;
__decorate([
    (0, decorators_1.withTimeoutAsync)(WLE_COMMANDS_LONG_TIMEOUT_MS)
], ShellWle.prototype, "getLicenseFiles", null);
__decorate([
    (0, decorators_1.withTimeoutAsync)(WLE_COMMANDS_TIMEOUT_MS)
], ShellWle.prototype, "getDevices", null);
__decorate([
    (0, decorators_1.withTimeoutAsync)(WLE_COMMANDS_TIMEOUT_MS)
], ShellWle.prototype, "getDevice", null);
__decorate([
    (0, decorators_1.withTimeoutAsync)(WLE_COMMANDS_LONG_TIMEOUT_MS)
], ShellWle.prototype, "sync", null);
