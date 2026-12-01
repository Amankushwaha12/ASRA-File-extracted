"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronRendererHotKeys = void 0;
const lodash_1 = require("lodash");
const types_1 = require("../types");
const keyNames_1 = require("../../../areas/shared/keyNames");
const common_1 = require("../../../areas/shared/common");
class ElectronRendererHotKeys {
    constructor() {
        this.isActivated = true;
        window.onkeydown = (e) => this.onKeyDown(e);
    }
    onKeyDown(e) {
        if (this.isActivated) {
            if (e.code === keyNames_1.keyNames.home || e.code === keyNames_1.keyNames.pageUp) {
                this.setFocusItem(types_1.eDirection.first, e);
            }
            else if (e.code === keyNames_1.keyNames.home || e.code === keyNames_1.keyNames.pageDown) {
                this.setFocusItem(types_1.eDirection.last, e);
            }
            else if (e.code === keyNames_1.keyNames.arrowDown) {
                this.setFocusItem(types_1.eDirection.next, e);
            }
            else if (e.code === keyNames_1.keyNames.arrowUp) {
                this.setFocusItem(types_1.eDirection.prev, e);
            }
            else if ((e.ctrlKey || e.metaKey) && e.code === keyNames_1.keyNames.keyF) {
                this.setFocusSearch();
            }
            else if (e.code === keyNames_1.keyNames.tab && e.ctrlKey) {
                this.setFocusHotspot(e.shiftKey ? types_1.eDirection.prev : types_1.eDirection.next);
            }
            else if (e.code === keyNames_1.keyNames.tab) {
                this.setFocusItem(e.shiftKey ? types_1.eDirection.prev : types_1.eDirection.next, e, true);
            }
            else if (ElectronRendererHotKeys.isPrintableCharacter(e.key)) {
                this.setFocusByFirstCharacter(e.key);
            }
        }
        else {
            if (e.code === keyNames_1.keyNames.arrowDown) {
                this.setFocusItem(types_1.eDirection.next, e);
            }
            else if (e.code === keyNames_1.keyNames.arrowUp) {
                this.setFocusItem(types_1.eDirection.prev, e);
            }
        }
    }
    start() {
        this.isActivated = true;
    }
    stop() {
        this.isActivated = false;
    }
    setFocusHotspot(direction) {
        let nextHotspotIndex = 0;
        let currentHotspotContainer = document.activeElement?.closest(".hotspotContainer");
        let visibleHotspotContainer = Array.from(document.querySelectorAll(".hotspotContainer"))
            ?.filter((el) => (0, common_1.isInViewport)(el));
        if (currentHotspotContainer) {
            let currentHotspotIndex = (0, lodash_1.indexOf)(visibleHotspotContainer, currentHotspotContainer);
            nextHotspotIndex = currentHotspotIndex + ElectronRendererHotKeys.fixedDirection(direction);
            if (nextHotspotIndex >= visibleHotspotContainer.length) {
                nextHotspotIndex = 0;
            }
            else if (nextHotspotIndex < 0) {
                nextHotspotIndex = visibleHotspotContainer.length - 1;
            }
        }
        Array.from(visibleHotspotContainer[nextHotspotIndex].querySelectorAll(".hotspotItem"))
            ?.find((el) => (0, common_1.isInViewport)(el))?.focus();
    }
    setFocusItem(direction, e, isTab) {
        let outOfBoundaries = false;
        let nextItemIndex = 0;
        let currentItem = document.activeElement;
        let homeOrEnd = direction === types_1.eDirection.first || direction === types_1.eDirection.last;
        let focusContainer = currentItem?.closest(isTab ? ".focusTabContainer" : ".focusListContainer");
        if (!focusContainer || !currentItem) {
            return;
        }
        let focusItems = Array.from(focusContainer.querySelectorAll(isTab ? ".focusTabItem" : ".focusListItem"))
            ?.filter((el) => (0, common_1.isInViewport)(el));
        if (homeOrEnd) {
            nextItemIndex = direction === types_1.eDirection.first ? 0 : focusItems.length - 1;
            e.preventDefault();
            focusItems[nextItemIndex]?.focus();
            return;
        }
        if (!isTab) {
            let closestListItem = currentItem?.closest(".focusListItemContainer");
            if (closestListItem?.contains(currentItem)) {
                currentItem = closestListItem?.getElementsByClassName("focusListItem")[0];
            }
        }
        let currentItemIndex = (0, lodash_1.indexOf)(focusItems, currentItem);
        if (currentItemIndex < 0) {
            return;
        }
        nextItemIndex = currentItemIndex + ElectronRendererHotKeys.fixedDirection(direction);
        if (nextItemIndex >= focusItems.length) {
            nextItemIndex = 0;
            outOfBoundaries = true;
        }
        else if (nextItemIndex < 0) {
            nextItemIndex = focusItems.length - 1;
            outOfBoundaries = true;
        }
        if (!isTab || outOfBoundaries) {
            e.preventDefault();
            focusItems[nextItemIndex]?.focus();
        }
    }
    setFocusSearch() {
        Array.from(document.querySelectorAll(".searchBox"))?.find((el) => (0, common_1.isInViewport)(el))?.focus();
    }
    setFocusByFirstCharacter(char) {
        let start, index;
        let focusContainer = document.activeElement?.closest(".focusListContainer");
        if (char.length > 1 || !focusContainer) {
            return;
        }
        char = char.toLowerCase();
        let currentItem = document.activeElement;
        if (currentItem instanceof HTMLInputElement && currentItem.type === "text") {
            return;
        }
        let focusItems = Array.from(focusContainer.querySelectorAll(".focusListItem"))
            ?.filter((el) => (0, common_1.isInViewport)(el));
        let firstChars = focusItems?.map((item) => item.getAttribute("data-name")?.trim()[0].toLowerCase() ?? "");
        start = (0, lodash_1.indexOf)(focusItems, currentItem) + 1;
        if (start >= focusItems.length) {
            start = 0;
        }
        index = firstChars.indexOf(char, start);
        if (index === -1) {
            index = firstChars.indexOf(char, 0);
        }
        if (index > -1) {
            focusItems[index]?.focus();
        }
    }
    static isPrintableCharacter(str) {
        return str.length === 1 && str.match(/\w/);
    }
    static fixedDirection(direction) {
        return direction === types_1.eDirection.next ? 1 : -1;
    }
}
exports.ElectronRendererHotKeys = ElectronRendererHotKeys;
