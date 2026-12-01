"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createBrazeLicensingEvent = void 0;
const types_1 = require("./types");
const types_2 = require("../devices/types");
const appInformationService_1 = require("../appInformation/appInformationService");
const common_1 = require("../version/common");
const osService_1 = require("../os/osService");
const types_3 = require("../os/types");
function brazePlatform() {
    return osService_1.osService.osType === types_3.eOSType.mac ? "mac" : "windows";
}
function createBrazeLicensingEvent(licenses, targetDevice) {
    let eventName = targetDevice.type === types_2.eDeviceType.cloud ? types_1.eBrazeEvents.licenseDeactivated : types_1.eBrazeEvents.licenseActivated;
    let productNamesById = new Map();
    licenses.forEach(lic => {
        let productId = String(lic.product.keys.productID ?? 0);
        if (!productNamesById.has(productId)) {
            productNamesById.set(productId, lic.product.name);
        }
    });
    let properties = {
        source: types_1.BRAZE_EVENT_SOURCE,
        source_version: (0, common_1.versionMajorMinorFixToString)(appInformationService_1.appInformationService.version),
        platform: brazePlatform(),
        device_id: targetDevice.id,
        device_name: targetDevice.name,
        license_count: licenses.length,
        product_ids: Array.from(productNamesById.keys()),
        product_names: Array.from(productNamesById.values())
    };
    return {
        eventName,
        properties
    };
}
exports.createBrazeLicensingEvent = createBrazeLicensingEvent;
