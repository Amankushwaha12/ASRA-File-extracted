"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainProtocolURI = void 0;
const electron_1 = require("electron");
const url_1 = require("url");
const logger_1 = require("../../log/logger");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const eventHandler_1 = require("../../async/eventHandler");
const common_1 = require("../../async/bridge/common");
const common_2 = require("../common");
const osService_1 = require("../../os/osService");
const types_1 = require("../../os/types");
const decorators_1 = require("../../decorators/decorators");
class ElectronMainProtocolURI {
    constructor() {
        this.lastURL = null;
        this.openURIBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_2.OPEN_URI);
        this.onOpenProtocolURL = new eventHandler_1.RetroactiveEventHandler();
        this.onOpenProtocolURL.subscribe(data => {
            this.lastURL = data;
            this.openURIBridge.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, data?.toString());
        });
        this.openURIBridge.subscribe(_ => this.lastURL && this.openURIBridge.bridge(common_1.ELECTRON_MAIN_PROCESS_ID, this.lastURL));
        let config = osService_1.osService.readJsonSync(osService_1.osService.concatPath(osService_1.osService.appPath, "package.json"));
        this.protocol = config.protocols?.schemes?.[0] ?? null;
        if (this.protocol) {
            logger_1.logger.info("ElectronMainProtocolURI:: handling", this.protocol);
            electron_1.app.removeAsDefaultProtocolClient(this.protocol);
            electron_1.app.setAsDefaultProtocolClient(this.protocol);
            electron_1.app.on("open-url", this.internalOnOpenUrl);
            if (osService_1.osService.osType === types_1.eOSType.windows) {
                electron_1.app.on("second-instance", this.onSecondInstance);
                this.scanArgsAndNotify(process.argv);
            }
        }
        else {
            logger_1.logger.warn("ElectronMainProtocolURI:: no protocol to handle");
        }
    }
    internalOnOpenUrl(event, url) {
        this.onOpenProtocolURL.notify(new url_1.URL(url));
        event.preventDefault();
    }
    onSecondInstance(_, argv, _workingDirectory) {
        this.scanArgsAndNotify(argv);
    }
    scanArgsAndNotify(argv) {
        if (!this.protocol) {
            return;
        }
        logger_1.logger.verbose(`${this.constructor.name}::scanArgsAndNotify`);
        let url = argv.find(arg => arg.toLowerCase().startsWith(this.protocol));
        if (url) {
            this.onOpenProtocolURL.notify(new url_1.URL(url));
        }
    }
    stop() {
        this.openURIBridge.unsubscribeAll();
        this.onOpenProtocolURL.unsubscribeAll();
        electron_1.app.removeListener("open-url", this.internalOnOpenUrl);
        if (osService_1.osService.osType === types_1.eOSType.windows) {
            electron_1.app.removeListener("second-instance", this.onSecondInstance);
        }
    }
    peek() {
        return this.lastURL;
    }
}
exports.ElectronMainProtocolURI = ElectronMainProtocolURI;
__decorate([
    decorators_1.bind
], ElectronMainProtocolURI.prototype, "internalOnOpenUrl", null);
__decorate([
    decorators_1.bind
], ElectronMainProtocolURI.prototype, "onSecondInstance", null);
