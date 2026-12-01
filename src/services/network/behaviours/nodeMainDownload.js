"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeMainDownload = void 0;
const https = __importStar(require("https"));
const fs_1 = require("fs");
class NodeMainDownload {
    constructor() {
        this.abortController = new AbortController();
    }
    async peek(uri) {
        throw new Error("method not implemented!");
    }
    async download(url, targetFile) {
        return new Promise((resolve, reject) => {
            https.get(url, response => {
                const code = response.statusCode ?? 0;
                if (code >= 400) {
                    return reject(new Error(response.statusMessage));
                }
                if (code > 300 && code < 400 && !!response.headers.location) {
                    return this.download(response.headers.location, targetFile);
                }
                let ws = (0, fs_1.createWriteStream)(targetFile, "utf8").on("finish", () => {
                    resolve(true);
                });
                response.pipe(ws);
            }).on('error', error => {
                reject(error);
            });
        });
    }
    stop() {
        this.abortController.abort();
    }
}
exports.NodeMainDownload = NodeMainDownload;
