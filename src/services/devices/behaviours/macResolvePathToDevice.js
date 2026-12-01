"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MacResolvePathToDevice = void 0;
const types_1 = require("../types");
const promiseFactory_1 = require("../../async/promiseFactory");
class MacResolvePathToDevice {
    getDevice(path, knownDevices) {
        let result;
        if (path.startsWith("/Volumes/")) {
            result = knownDevices.find(d => d.type === types_1.eDeviceType.external && path.startsWith(d.path));
        }
        else {
            result = knownDevices.find(d => d.type === types_1.eDeviceType.computer);
        }
        return (0, promiseFactory_1.resolve)(result || null);
    }
}
exports.MacResolvePathToDevice = MacResolvePathToDevice;
