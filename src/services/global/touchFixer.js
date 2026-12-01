"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
if (typeof window !== "undefined") {
    if (typeof window["DocumentTouch"] === "undefined") {
        window["DocumentTouch"] = HTMLDocument;
    }
}
else {
    require("electron")?.app?.commandLine.appendSwitch("touch-events", "enabled");
}
