"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OnlineStatusContext = void 0;
const react_1 = require("react");
const types_1 = require("../../services/network/types");
exports.OnlineStatusContext = (0, react_1.createContext)(types_1.eOnlineStatus.online);
