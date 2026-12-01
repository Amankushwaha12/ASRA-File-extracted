"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLastSelectorComponent = exports.getTourKeyFromUrl = void 0;
const common_1 = require("../main/common");
const logger_1 = require("../../services/log/logger");
const SELECTOR_COMPONENT_REGEX = /[*a-zA-Z\-.:]*(?:\[[^\]]+\])?\s*/g;
function getTourKeyFromUrl(url) {
    let sections = (0, common_1.getSectionsFromUrl)(url);
    if (sections.length > 0 && sections[0].startsWith("tour")) {
        let stepNo = parseInt(url.searchParams.get("step") ?? "1");
        if (isNaN(stepNo)) {
            stepNo = 1;
        }
        return {
            tourName: url.searchParams.get("id") ?? "overview",
            stepNo: stepNo
        };
    }
    return null;
}
exports.getTourKeyFromUrl = getTourKeyFromUrl;
function getLastSelectorComponent(selector) {
    if (!selector) {
        return "";
    }
    const components = selector.match(SELECTOR_COMPONENT_REGEX)?.filter(component => !!component);
    if (!components) {
        logger_1.logger.error("getLastSelectorComponent", "cannot get last descendant of selector", selector);
    }
    return components?.[components.length - 1] || "";
}
exports.getLastSelectorComponent = getLastSelectorComponent;
