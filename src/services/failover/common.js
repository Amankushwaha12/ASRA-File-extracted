"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SALVAGE_TIMEOUT_MS = exports.IS_ALIVE_RETRIES = exports.IS_ALIVE_MS = void 0;
exports.IS_ALIVE_MS = 500;
exports.IS_ALIVE_RETRIES = 20;
exports.SALVAGE_TIMEOUT_MS = exports.IS_ALIVE_MS * exports.IS_ALIVE_RETRIES;
