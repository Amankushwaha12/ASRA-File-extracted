"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RendererProductIcon = void 0;
const eventHandler_1 = require("../../async/eventHandler");
const osService_1 = require("../../os/osService");
const connection_1 = require("../../network/connection");
const wavesData_1 = require("../../configuration/waves/wavesData");
const url_1 = require("url");
const logger_1 = require("../../log/logger");
const types_1 = require("../../types");
const utils_1 = require("../../utils");
const common_1 = require("../common");
class RendererProductIcon {
    constructor() {
        this.resolvedImages = new Map();
        this.resolvingNow = new Set();
        this.onIconResolved = new eventHandler_1.EventHandler();
    }
    getCurrentIcon(productImageFileName) {
        let result = "";
        let imageFileName = productImageFileName;
        if (imageFileName && !this.resolvedImages.has(imageFileName)) {
            let embedded = RendererProductIcon.imageFileNameToLocalPath(imageFileName);
            if (osService_1.osService.existsSync(embedded)) {
                this.resolvedImages.set(imageFileName, embedded);
                result = embedded;
            }
            else if (!this.resolvingNow.has(imageFileName)) {
                this.resolvingNow.add(imageFileName);
                let downloadedFileName = osService_1.osService.concatPath(osService_1.osService.internalCachePath, "Images", `${imageFileName}.png`);
                if (osService_1.osService.existsSync(downloadedFileName)) {
                    (0, utils_1.sleep)(common_1.IMAGE_RELOAD_TIMEOUT_MS).then(() => this.updateAndNotify(productImageFileName, downloadedFileName));
                }
                else {
                    this.download(productImageFileName, downloadedFileName)
                        .then(resolvedFileName => this.updateAndNotify(productImageFileName, resolvedFileName));
                }
            }
        }
        else {
            result = this.resolvedImages.get(productImageFileName);
        }
        return result || RendererProductIcon.imageFileNameToLocalPath();
    }
    async download(productImageFileName, downloadedFileName) {
        let resolvedFileName = RendererProductIcon.imageFileNameToLocalPath();
        try {
            if ((await connection_1.connection.download(`${wavesData_1.wavesData.wavesImagesCDN}/icons/${productImageFileName}.png?w=256`, downloadedFileName)) &&
                await osService_1.osService.exists(downloadedFileName)) {
                resolvedFileName = (0, url_1.pathToFileURL)(downloadedFileName).toString();
            }
        }
        catch (e) {
            logger_1.logger.warn(`${this.constructor.name}::download failed ${productImageFileName}`, types_1.CentralError.parse(e).message);
        }
        return resolvedFileName;
    }
    isResolved(productImageFileName) {
        return this.resolvedImages.has(productImageFileName);
    }
    static imageFileNameToLocalPath(imageFileName) {
        return `${osService_1.osService.appPath}/res/images/products/${imageFileName || "logo"}.png`;
    }
    get logo() {
        return RendererProductIcon.imageFileNameToLocalPath();
    }
    updateAndNotify(productImageFileName, resolvedFileName) {
        this.resolvingNow.delete(productImageFileName);
        this.resolvedImages.set(productImageFileName, resolvedFileName);
        this.onIconResolved.notify({ productImageFileName: productImageFileName, imageUrl: resolvedFileName });
    }
}
exports.RendererProductIcon = RendererProductIcon;
