"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SimpleUserInteractiveProgressReporterSupport = void 0;
class SimpleUserInteractiveProgressReporterSupport {
    constructor(failureUriTitle, uri) {
        this.errorTitle = failureUriTitle;
        this.uri = uri;
    }
    getUriFromError(e) {
        return e?.object?.customisedUri || this.uri;
    }
}
exports.SimpleUserInteractiveProgressReporterSupport = SimpleUserInteractiveProgressReporterSupport;
