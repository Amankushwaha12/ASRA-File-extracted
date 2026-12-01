"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DummyStyleOverrideBehaviour = void 0;
const logger_1 = require("../../log/logger");
class DummyStyleOverrideBehaviour {
    setStyleOverrides(value) {
        logger_1.logger.verbose(`${this.constructor.name}::setStyleOverrides was called with [${value}]`);
    }
}
exports.DummyStyleOverrideBehaviour = DummyStyleOverrideBehaviour;
