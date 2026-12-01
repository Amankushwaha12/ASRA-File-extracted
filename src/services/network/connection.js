"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.connection = void 0;
const types_1 = require("./types");
const eventHandler_1 = require("../async/eventHandler");
const promiseFactory_1 = require("../async/promiseFactory");
const logger_1 = require("../log/logger");
const common_1 = require("./common");
const utils_1 = require("../utils");
class Connection {
    constructor() {
        this.slowNetworkTimeoutMS = common_1.SLOW_NETWORK_TIMEOUT_MS;
        this.initialized = false;
        this.lastStatus = types_1.eOnlineStatus.online;
        this.onStatusChanged = new eventHandler_1.EventHandler();
        (0, utils_1.globalize)(this);
    }
    init(webApiBehaviour, networkStatusBehaviour, downloadBehaviour, dnsResolverBehaviour) {
        this.webApiBehaviour = webApiBehaviour;
        this.networkStatusBehaviour = networkStatusBehaviour;
        this.downloadBehaviour = downloadBehaviour;
        this.dnsResolverBehaviour = dnsResolverBehaviour;
        this.networkStatusBehaviour.onStatusChanged.subscribe(eventArgs => this.setStatus(eventArgs));
        this.networkStatusBehaviour.getNetworkStatus()
            .then(onlineStatus => this.setStatus(this.lastStatus === types_1.eOnlineStatus.slowConnection && onlineStatus === types_1.eOnlineStatus.online ? types_1.eOnlineStatus.slowConnection : onlineStatus))
            .catch(() => this.setStatus(types_1.eOnlineStatus.noNetwork));
        this.initialized = true;
    }
    isInitialized() {
        return this.initialized;
    }
    peek(uri) {
        return this.downloadBehaviour.peek(uri);
    }
    download(uri, target) {
        logger_1.logger.verbose(`${this.constructor.name}::download`, uri);
        return this.downloadBehaviour.download(uri, target);
    }
    async post(uri, data) {
        return this.runCommandWithMonitor(() => this.webApiBehaviour.post(uri, data));
    }
    async get(uri) {
        return this.runCommandWithMonitor(() => this.webApiBehaviour.get(uri));
    }
    async runCommandWithMonitor(action) {
        let networkStatus = this.lastStatus === types_1.eOnlineStatus.slowConnection ? types_1.eOnlineStatus.online : this.lastStatus;
        let turtleTimeout = setTimeout(() => {
            networkStatus = types_1.eOnlineStatus.slowConnection;
            logger_1.logger.warn("connection::runCommandWithMonitor has detected slow internet connection");
        }, this.slowNetworkTimeoutMS);
        try {
            let result = await action();
            clearTimeout(turtleTimeout);
            return result;
        }
        catch (err) {
            return (0, promiseFactory_1.reject)(err);
        }
        finally {
            clearTimeout(turtleTimeout);
            if (networkStatus !== this.lastStatus) {
                this.setStatus(networkStatus);
            }
        }
    }
    getNetworkStatus() {
        return this.networkStatusBehaviour.getNetworkStatus();
    }
    setStatus(onlineStatus) {
        if (this.lastStatus === onlineStatus) {
            return;
        }
        logger_1.logger.verbose("Connection::setStatus network status is", types_1.eOnlineStatus[onlineStatus]);
        this.lastStatus = onlineStatus;
        this.onStatusChanged.notify(this.lastStatus);
    }
    resolve(uri) {
        return this.dnsResolverBehaviour.resolve(uri);
    }
    setSlowNetworkTimeoutMS(slowNetworkTimeoutMS) {
        this.slowNetworkTimeoutMS = slowNetworkTimeoutMS;
    }
}
exports.connection = new Connection();
