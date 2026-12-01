"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ThemeContext = void 0;
const react_1 = require("react");
const types_1 = require("../../services/theme/types");
exports.ThemeContext = (0, react_1.createContext)(types_1.eThemeCategory.light);
