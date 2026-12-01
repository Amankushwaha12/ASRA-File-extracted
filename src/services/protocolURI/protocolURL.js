"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.protocolURL = void 0;
const url_1 = require("url");
const utils_1 = require("../utils");
const PROTOCOL_URL_PERSISTENCE = "PROTOCOL_URL_PERSISTENCE";
class ProtocolURL {
    init(behaviour, persistenceBehaviour) {
        this.behaviour = behaviour;
        this.persistenceBehaviour = persistenceBehaviour;
        (0, utils_1.globalize)(this);
    }
    get onOpenProtocolURL() {
        return this.behaviour.onOpenProtocolURL;
    }
    stop() {
        this.behaviour.stop();
    }
    peek() {
        return this.behaviour.peek();
    }
    persist() {
        let url = this.peek();
        if (url) {
            this.persistenceBehaviour?.saveSync(PROTOCOL_URL_PERSISTENCE, url.toString());
        }
    }
    loadIfPersisted() {
        let saved = this.persistenceBehaviour?.loadSync(PROTOCOL_URL_PERSISTENCE);
        if (saved) {
            this.onOpenProtocolURL.notify(new url_1.URL(saved));
            this.persistenceBehaviour?.saveSync(PROTOCOL_URL_PERSISTENCE, null);
        }
    }
}
exports.protocolURL = new ProtocolURL();
