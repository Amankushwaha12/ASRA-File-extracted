"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MacNodeSetIcon = void 0;
const shellProcess_1 = require("../../externalProcess/shellProcess");
const osService_1 = require("../../os/osService");
const types_1 = require("../../types");
const logger_1 = require("../../log/logger");
class MacNodeSetIcon {
    async setWavesIconToFolder(folder) {
        let result = false;
        try {
            let setIconTool = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "bin", "setIcon");
            let expectedIconHiddenFile = osService_1.osService.concatPath(folder, "Icon\r");
            let iconPath = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "folderIcon", "Folder.icns");
            await shellProcess_1.shellProcess.start(`"${setIconTool}" -f -i "${iconPath}" --folder "${folder}"`);
            if (osService_1.osService.existsSync(expectedIconHiddenFile)) {
                await shellProcess_1.shellProcess.start(`chmod a+rw "${expectedIconHiddenFile}"`);
            }
            result = true;
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.error(`${this.constructor.name}::setIcon unable to set icon`, parsedError.message, parsedError.stack);
        }
        return result;
    }
}
exports.MacNodeSetIcon = MacNodeSetIcon;
