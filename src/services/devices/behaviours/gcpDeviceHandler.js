"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GcpDeviceHandler = void 0;
const osService_1 = require("../../os/osService");
class GcpDeviceHandler {
    async handle(devices) {
        if (osService_1.osService.metadata.isGCPCloud) {
            devices = devices.map(device => {
                return {
                    ...device,
                    status: device.status
                };
            });
        }
        return devices;
    }
}
exports.GcpDeviceHandler = GcpDeviceHandler;
