"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
global.eval = () => {
    throw new Error("eval call was disabled.");
};
if (typeof window !== "undefined") {
    window.eval = global.eval;
    window.open = () => { throw new Error("open was disabled."); };
}
