"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererStyleOverridesBehaviour = void 0;
const chokidar_1 = require("chokidar");
const osService_1 = require("../../os/osService");
const openExternal_1 = require("../../externalProcess/openExternal");
const utils_1 = require("../../utils");
const centralSettings_1 = require("../../configuration/central/centralSettings");
class ElectronRendererStyleOverridesBehaviour {
    constructor() {
        this.scriptID = "styleOverrideLink";
        this.watcher = null;
    }
    setStyleOverrides(value) {
        let element = document.querySelector(`#${this.scriptID}`);
        let fileName = osService_1.osService.concatPath(osService_1.osService.dumpPath, "overrides.css");
        if (!element) {
            if (!value) {
                return;
            }
            if (!osService_1.osService.existsSync(fileName)) {
                osService_1.osService.writeFileSync(fileName, `/* Write below this line*/`);
            }
            let element = document.createElement("link");
            element.rel = "stylesheet";
            element.id = this.scriptID;
            element.href = fileName;
            document.head.appendChild(element);
        }
        element?.setAttribute("media", value ? "" : "none");
        if (value) {
            openExternal_1.openExternal.browse(fileName);
            this.startWatch(fileName);
        }
        else {
            this.stop();
        }
    }
    startWatch(fileName) {
        this.watcher = (0, chokidar_1.watch)(fileName, {
            usePolling: true,
            interval: 100
        });
        this.watcher.on("change", () => {
            let element = document.querySelector(`#${this.scriptID}`);
            if (!element || !element.href) {
                return;
            }
            element.href = element.href.replace(/\?r=.+$/, "") + `?r=${(0, utils_1.dateFormat)(new Date(), centralSettings_1.centralSettings.digitsOnlyDateFormat)}`;
        });
    }
    stop() {
        this.watcher?.close();
        this.watcher = null;
    }
}
exports.ElectronRendererStyleOverridesBehaviour = ElectronRendererStyleOverridesBehaviour;
