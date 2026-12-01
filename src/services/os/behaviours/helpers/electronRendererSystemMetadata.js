"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererSystemMetadata = void 0;
const electronRendererPromiseBridge_1 = require("../../../async/bridge/electronRendererPromiseBridge");
const common_1 = require("../common");
class ElectronRendererSystemMetadata {
    constructor(data) {
        this.cpuModel = data.cpuModel;
        this.isMetalFrameworkSupported = data.isMetalFrameworkSupported;
        this.isVenue = data.isVenue;
        this.isAIO = data.isAIO;
        this.isAWSCloud = data.isAWSCloud;
        this.isGCPCloud = data.isGCPCloud;
    }
    static async create() {
        let data = await (new electronRendererPromiseBridge_1.ElectronRendererPromiseBridge(common_1.GET_SYSTEM_METADATA_REQUEST)).send();
        return new ElectronRendererSystemMetadata(data);
    }
}
exports.ElectronRendererSystemMetadata = ElectronRendererSystemMetadata;
