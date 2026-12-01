"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WindowsResolvePathToDevice = void 0;
const types_1 = require("../types");
const promiseFactory_1 = require("../../async/promiseFactory");
class WindowsResolvePathToDevice {
    async getDevice(path, knownDevices) {
        let result = null;
        let comp = null;
        let pathShortened = (path.length >= 3 ? path.substring(0, 3) : path).toLowerCase();
        for (let device of knownDevices) {
            if (device.path.toLowerCase() === pathShortened) {
                result = device;
                break;
            }
            if (device.type === types_1.eDeviceType.computer) {
                comp = device;
            }
        }
        return (0, promiseFactory_1.resolve)(result || comp);
    }
}
exports.WindowsResolvePathToDevice = WindowsResolvePathToDevice;
