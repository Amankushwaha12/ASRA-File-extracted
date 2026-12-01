"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.dialogService = void 0;
const types_1 = require("./types");
const actions_1 = require("./actions");
const eventHandler_1 = require("../async/eventHandler");
const hotKeysService_1 = require("../hotKeys/hotKeysService");
class DialogService {
    constructor() {
        this.dialogStack = [];
        this.id = 0;
        this.onClose = new eventHandler_1.EventHandler();
        this.customDialogs = {};
        this.onOpen = new eventHandler_1.EventHandler();
        this.onRemoteRequest = new eventHandler_1.EventHandler();
    }
    init(selectFolderBehaviour, saveAsBehaviour) {
        this.selectFolderBehaviour = selectFolderBehaviour;
        this.saveAsBehaviour = saveAsBehaviour;
    }
    getCustomComponent(customDialogType) {
        if (!this.customDialogs[customDialogType]) {
            throw new Error(`Missing custom dialog handler for ${types_1.eCustomDialog[customDialogType]}`);
        }
        return this.customDialogs[customDialogType];
    }
    registerCustomComponents(customComponents) {
        this.customDialogs = { ...this.customDialogs, ...customComponents };
    }
    showOKDialog(title, message, closeable = false, action) {
        return this.showDialog({
            title: title,
            message: message,
            actions: [
                new actions_1.DialogActionButton("ok", types_1.eDialogResult.ok, "", action)
            ],
            closeable: closeable,
            className: "generic ok"
        });
    }
    showDialog(info) {
        let newID = ++this.id;
        hotKeysService_1.hotKeysService.stop();
        this.dialogStack.push({ info: info, id: newID });
        this.onOpen.notify(info);
        return new Promise(resolve => {
            let listenerID = this.onClose.subscribe(result => {
                if (result.id !== newID) {
                    return;
                }
                this.onClose.unsubscribeByID(listenerID);
                resolve(result.result);
            });
        });
    }
    showCustomDialog(customDialog, params) {
        let customDialogInfo = this.getCustomComponent(customDialog);
        params ||= {};
        return this.showDialog({ title: "", closeable: true, ...customDialogInfo, ...params });
    }
    close(result) {
        let item = this.dialogStack.pop();
        if (!item) {
            return;
        }
        this.onClose.notify({
            result: result,
            id: item.id,
            info: item.info
        });
        if (this.dialogStack.length > 0) {
            this.onOpen.notify(this.dialogStack[this.dialogStack.length - 1].info);
        }
        else {
            hotKeysService_1.hotKeysService.start();
        }
    }
    selectFolder(options) {
        return this.selectFolderBehaviour.selectFolder(options);
    }
    saveAs(options) {
        return this.saveAsBehaviour.saveAs(options);
    }
    hasOpenedDialog() {
        return this.dialogStack.length > 0;
    }
}
exports.dialogService = new DialogService();
