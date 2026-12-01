"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionContext = exports.SessionContextData = void 0;
const react_1 = require("react");
const eventHandler_1 = require("../../services/async/eventHandler");
class SessionContextData {
    constructor(onChange, data) {
        this.showTargetDevices = true;
        this.searchDefaultOpen = true;
        if (data) {
            this.showTargetDevices = data.showTargetDevices;
            this.searchDefaultOpen = data.searchDefaultOpen;
        }
        this.onChange = onChange;
    }
    propagateChange(data) {
        this.onChange.notify(data);
    }
    setShowTargetDevices(value) {
        this.propagateChange({ ...this, showTargetDevices: value });
    }
    setSearchDefaultOpen(value) {
        this.propagateChange({ ...this, searchDefaultOpen: value });
    }
}
exports.SessionContextData = SessionContextData;
exports.SessionContext = (0, react_1.createContext)(new SessionContextData(new eventHandler_1.EventHandler()));
