"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronMainFileAssociation = void 0;
const electron_1 = require("electron");
const electronMainEventBridge_1 = require("../../async/bridge/electronMainEventBridge");
const common_1 = require("../common");
const eventHandler_1 = require("../../async/eventHandler");
const common_2 = require("../../async/bridge/common");
const decorators_1 = require("../../decorators/decorators");
class ElectronMainFileAssociation {
    constructor() {
        this.openFileBridge = new electronMainEventBridge_1.ElectronMainEventBridge(common_1.OPEN_FILE);
        this.onOpenFileRequest = new eventHandler_1.RetroactiveEventHandler();
        this.onOpenFileRequest.subscribe(data => {
            this.lastPath = data;
            this.openFileBridge.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, data);
        });
        this.openFileBridge.subscribe(_d => this.lastPath && this.openFileBridge.bridge(common_2.ELECTRON_MAIN_PROCESS_ID, this.lastPath));
        electron_1.app.on("open-file", this.internalOnOpenFile);
    }
    stop() {
        this.onOpenFileRequest.unsubscribeAll();
        this.openFileBridge.unsubscribeAll();
        electron_1.app.removeListener("open-file", this.internalOnOpenFile);
    }
    internalOnOpenFile(event, path) {
        this.onOpenFileRequest.notify(path);
        event.preventDefault();
    }
    peek() {
        return this.lastPath || null;
    }
}
exports.ElectronMainFileAssociation = ElectronMainFileAssociation;
__decorate([
    decorators_1.bind
], ElectronMainFileAssociation.prototype, "internalOnOpenFile", null);
