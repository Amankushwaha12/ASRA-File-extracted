"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronWinMainFileAssociation = void 0;
const electron_1 = require("electron");
const electronMainFileAssociation_1 = require("./electronMainFileAssociation");
const logger_1 = require("../../log/logger");
const common_1 = require("../../offlineInstaller/common");
const decorators_1 = require("../../decorators/decorators");
class ElectronWinMainFileAssociation extends electronMainFileAssociation_1.ElectronMainFileAssociation {
    constructor() {
        super();
        electron_1.app.on("second-instance", this.onSecondInstance);
        this.scanArgsAndNotify(process.argv);
    }
    stop() {
        super.stop();
        logger_1.logger.critical("ElectronWinMainFileAssociation::stop");
        electron_1.app.removeListener("second-instance", this.onSecondInstance);
    }
    scanArgsAndNotify(argv) {
        let fileToOpen = argv.find(arg => arg.toLowerCase().endsWith(common_1.INSTALLER_METADATA_FILE_EXTENSION_WITH_DOT));
        if (fileToOpen) {
            this.onOpenFileRequest.notify(fileToOpen);
        }
    }
    onSecondInstance(_event, argv, _workingDirectory) {
        this.scanArgsAndNotify(argv);
    }
}
exports.ElectronWinMainFileAssociation = ElectronWinMainFileAssociation;
__decorate([
    decorators_1.bind
], ElectronWinMainFileAssociation.prototype, "onSecondInstance", null);
