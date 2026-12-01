"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyticsService = exports.AnalyticsService = void 0;
const common_1 = require("./common");
class AnalyticsService {
    init(ga, braze) {
        this.ga = ga;
        this.braze = braze ?? this.braze;
    }
    async collect(events, sessionData) {
        if (!(0, common_1.isAnalyticsAllowedOnThisInstallation)()) {
            return true;
        }
        let results = await Promise.all([
            events.ga?.length ? this.ga?.collect(events.ga, sessionData) : true,
            events.braze?.length ? this.braze?.collect(events.braze, sessionData) : true
        ]);
        return results.every(result => result !== false);
    }
}
exports.AnalyticsService = AnalyticsService;
exports.analyticsService = new AnalyticsService();
