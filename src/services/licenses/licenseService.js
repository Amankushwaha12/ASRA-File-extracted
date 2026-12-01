"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.licenseService = void 0;
class LicenseService {
    init(behaviour) {
        this.behaviour = behaviour;
    }
    moveLicenses(sessionData, licenses, targetDevice) {
        return this.behaviour.moveLicenses(sessionData, licenses, targetDevice);
    }
    recoverLicenses(sessionData, licenses, targetDevice) {
        return this.behaviour.recoverLicenses(sessionData, licenses, targetDevice);
    }
}
exports.licenseService = new LicenseService();
