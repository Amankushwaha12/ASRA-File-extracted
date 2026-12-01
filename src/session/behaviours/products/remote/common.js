"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isDateValid = void 0;
const isDateValid = (date) => (date.getTime() > 0 && date.getFullYear() < 9999);
exports.isDateValid = isDateValid;
