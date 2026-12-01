"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeDnsResolver = void 0;
const url_1 = require("url");
const promises_1 = require("dns/promises");
const types_1 = require("../../types");
const logger_1 = require("../../log/logger");
const promiseFactory_1 = require("../../async/promiseFactory");
const utils_1 = require("../../utils");
const MAX_WAIT_MS = 5000;
class NodeDnsResolver {
    async resolve(uri) {
        try {
            let host = (0, url_1.parse)(uri).host;
            if (!host) {
                return "N/A (invalid host)";
            }
            return (0, promiseFactory_1.first)([
                (0, promises_1.resolve)(host).then(addresses => addresses?.[0] ?? "N/A").catch(e => `N/A (${types_1.CentralError.parse(e).message})`),
                (0, utils_1.sleep)(MAX_WAIT_MS).then(() => "N/A (Timeout)")
            ]);
        }
        catch (e) {
            let parsedError = types_1.CentralError.parse(e);
            logger_1.logger.warn(`${this.constructor.name}::resolve failed to resolve for [${uri}]`, parsedError.message);
            return "N/A (Error)";
        }
    }
}
exports.NodeDnsResolver = NodeDnsResolver;
