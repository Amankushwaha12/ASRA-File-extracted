"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenICalFileBehaviour = void 0;
const osService_1 = require("../../os/osService");
const types_1 = require("../../os/types");
const createICalFileBehaviour_1 = require("./createICalFileBehaviour");
const shellProcess_1 = require("../../externalProcess/shellProcess");
class OpenICalFileBehaviour extends createICalFileBehaviour_1.CreateICalFileBehaviour {
    async openIcsFile(_filename) {
        if (osService_1.osService.osType === types_1.eOSType.mac) {
            await shellProcess_1.shellProcess.start(`open "${this.basePath}"`);
        }
        else if (osService_1.osService.osType === types_1.eOSType.windows) {
            await shellProcess_1.shellProcess.start(`start "" "${this.basePath}"`);
        }
    }
}
exports.OpenICalFileBehaviour = OpenICalFileBehaviour;
