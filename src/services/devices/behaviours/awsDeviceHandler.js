"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AwsDeviceHandler = void 0;
const osService_1 = require("../../os/osService");
class AwsDeviceHandler {
    async handle(devices) {
        if (osService_1.osService.metadata.isAWSCloud) {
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
exports.AwsDeviceHandler = AwsDeviceHandler;
