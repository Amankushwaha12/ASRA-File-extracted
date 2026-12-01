"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WinNodeSetIcon = void 0;
const shellProcess_1 = require("../../externalProcess/shellProcess");
const osService_1 = require("../../os/osService");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
class WinNodeSetIcon {
    async setWavesIconToFolder(folder) {
        let result = false;
        let folderAttribChanged = false;
        try {
            let targetDesktopIniFile = osService_1.osService.concatPath(folder, "desktop.ini");
            let targetFolderIconFile = osService_1.osService.concatPath(folder, "Folder.ico");
            let sourceIconPath = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "folderIcon", "Folder.ico");
            let sourceDesktopIniPath = osService_1.osService.concatPath(osService_1.osService.externalResourcesPath, "folderIcon", "desktop.ini");
            await shellProcess_1.shellProcess.start(`attrib -S "${folder}"`);
            folderAttribChanged = true;
            if (osService_1.osService.existsSync(targetDesktopIniFile)) {
                await shellProcess_1.shellProcess.start(`attrib -S -H "${targetDesktopIniFile}"`);
            }
            if (!await osService_1.osService.copyFile(sourceDesktopIniPath, targetDesktopIniFile)) {
                logger_1.logger.warn(`${this.constructor.name}::setFolderIcon could not copy desktop.ini file`);
                return result;
            }
            if (osService_1.osService.existsSync(targetFolderIconFile)) {
                await shellProcess_1.shellProcess.start(`attrib -H "${targetFolderIconFile}"`);
            }
            if (!await osService_1.osService.copyFile(sourceIconPath, targetFolderIconFile)) {
                logger_1.logger.warn(`${this.constructor.name}::setFolderIcon could not copy Folder.ico file`);
                return result;
            }
            await shellProcess_1.shellProcess.start(`attrib +S "${folder}"`);
            folderAttribChanged = false;
            await shellProcess_1.shellProcess.start(`attrib +H +S "${targetDesktopIniFile}"`);
            await shellProcess_1.shellProcess.start(`attrib +H "${targetFolderIconFile}"`);
            result = true;
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.warn(`${this.constructor.name}::setFolderIcon could not set icon`, parsedError.message, parsedError.stack);
        }
        finally {
            if (folderAttribChanged) {
                try {
                    await shellProcess_1.shellProcess.start(`attrib +S "${folder}"`);
                }
                catch (e) {
                    let parsedError = types_1.CentralError.parse(e);
                    logger_1.logger.warn(`${this.constructor.name}::setFolderIcon could not revert folder attribute`, parsedError.message, parsedError.stack);
                }
            }
        }
        return result;
    }
}
exports.WinNodeSetIcon = WinNodeSetIcon;
