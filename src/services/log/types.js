"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eLogCategory = void 0;
var eLogCategory;
(function (eLogCategory) {
    eLogCategory[eLogCategory["verbose"] = 0] = "verbose";
    eLogCategory[eLogCategory["info"] = 1] = "info";
    eLogCategory[eLogCategory["warning"] = 2] = "warning";
    eLogCategory[eLogCategory["error"] = 3] = "error";
    eLogCategory[eLogCategory["critical"] = 4] = "critical";
})(eLogCategory || (exports.eLogCategory = eLogCategory = {}));
