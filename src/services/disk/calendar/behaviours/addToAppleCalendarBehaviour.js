"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AddToAppleCalendarBehaviour = void 0;
const createICalFileBehaviour_1 = require("./createICalFileBehaviour");
const osService_1 = require("../../os/osService");
const types_1 = require("../../os/types");
const shellProcess_1 = require("../../externalProcess/shellProcess");
class AddToAppleCalendarBehaviour extends createICalFileBehaviour_1.CreateICalFileBehaviour {
    async openIcsFile(filename) {
        if (osService_1.osService.osType === types_1.eOSType.mac) {
            await shellProcess_1.shellProcess.start(`open "${filename}"`);
        }
        else if (osService_1.osService.osType === types_1.eOSType.windows) {
            await shellProcess_1.shellProcess.start(`start "" "${this.basePath}"`);
        }
    }
}
exports.AddToAppleCalendarBehaviour = AddToAppleCalendarBehaviour;
