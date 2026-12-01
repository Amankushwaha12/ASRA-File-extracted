"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.statistics = void 0;
const utils_1 = require("../utils");
class Statistics {
    constructor() {
        (0, utils_1.globalize)(this);
    }
    init(installStatsBehaviour) {
        this.installStatsBehaviour = installStatsBehaviour;
    }
    report(sessionData, source, productVersionIDs, result) {
        return this.installStatsBehaviour.report(sessionData, source, productVersionIDs, result);
    }
}
exports.statistics = new Statistics();
