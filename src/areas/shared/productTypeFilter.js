"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProductTypeFilter = void 0;
const react_1 = __importDefault(require("react"));
const lodash_1 = require("lodash");
const dropDownMenu_1 = require("./controls/dropDownMenu");
const translation_1 = require("../../services/translation/translation");
const common_1 = require("./common");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
class ProductTypeFilter extends react_1.default.Component {
    constructor(props) {
        super(props);
        this.state = {};
    }
    render() {
        let itemsAndCaption = this.getItemsAndCaption();
        return react_1.default.createElement("div", { className: this.props.classes, "data-tour-id": "productsFilters" },
            react_1.default.createElement("label", { "aria-hidden": true }, translation_1.translation.GENERAL__FILTER_VIEW__TITLE),
            react_1.default.createElement(dropDownMenu_1.DropDownMenu, { className: "installOptionsDropDown", caption: itemsAndCaption.caption, items: itemsAndCaption.items, accessibility: this.props.accessibility, openCloseTourID: "menu", hotspotItem: true, alignMenu: dropDownMenu_1.eDropdownMenuAlign.near, emphasizeTrigger: false, dontCloseOnClick: itemsAndCaption.multiSelect }));
    }
    getItemsAndCaption() {
        let selectedCaptions = [];
        let versionOrApplicationFilter = this.props.majorVersionFilter.versionOrApplication[this.props.majorVersionFilter.group];
        let minOnlineVersion = (0, lodash_1.min)(centralSettings_1.centralSettings.onlineProducts.map(op => op.repositoryKey)) || 0;
        let showPlugins = [];
        let showLegacyPlugins = [];
        for (let repo of this.props.showPlugins) {
            if (repo < minOnlineVersion) {
                showLegacyPlugins.push(repo);
            }
            else {
                showPlugins.push(repo);
            }
        }
        let items = showPlugins.sort((a, b) => b - a).map(pluginRepository => {
            let checked = versionOrApplicationFilter.showPlugins.includes(pluginRepository);
            let itemCaption = `V${pluginRepository} ${translation_1.translation.GENERAL__FILTER_PLUGINS__TITLE}`;
            if (checked) {
                selectedCaptions.push(itemCaption);
            }
            return {
                focus: common_1.FOCUSABLE,
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.checkbox,
                caption: itemCaption,
                className: `${checked ? "selected" : ""}`,
                onClick: () => this.toggleRepository(pluginRepository),
                checked: checked,
                accessibility: { label: itemCaption, role: "checkbox" }
            };
        });
        if (this.props.showSoundGridApplications) {
            let checked = versionOrApplicationFilter.showSoundGridApplications;
            items.push({
                focus: common_1.FOCUSABLE,
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.checkbox,
                caption: translation_1.translation.GENERAL__FILTER_SG_APPLICATIONS__TITLE,
                className: `${checked ? "selected" : ""}`,
                onClick: () => this.toggleIsSoundGridApplication(!versionOrApplicationFilter.showSoundGridApplications),
                checked: checked,
                accessibility: { label: translation_1.translation.GENERAL__FILTER_SG_APPLICATIONS__TITLE, role: "checkbox" }
            });
            if (checked) {
                selectedCaptions.push(translation_1.translation.GENERAL__FILTER_SG_APPLICATIONS__TITLE);
            }
        }
        if (this.props.showPluginSubscriptions || this.props.showApplicationSubscriptions) {
            let checked = versionOrApplicationFilter.showPluginSubscriptions || versionOrApplicationFilter.showApplicationSubscriptions;
            items.unshift({
                focus: common_1.FOCUSABLE,
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.checkbox,
                caption: translation_1.translation.GENERAL__FILTER_SUBSCRIPTIONS__TITLE,
                className: `${checked ? "selected" : ""}`,
                onClick: () => this.toggleShowSubscription(!checked),
                checked: checked,
                accessibility: { label: translation_1.translation.GENERAL__FILTER_SUBSCRIPTIONS__TITLE, role: "checkbox" }
            });
            if (checked) {
                selectedCaptions.unshift(translation_1.translation.GENERAL__FILTER_SUBSCRIPTIONS__TITLE);
            }
        }
        if (showLegacyPlugins.length > 0) {
            items.splice(items.length, 0, ...showLegacyPlugins.sort((a, b) => b - a).map((pluginRepository, i) => {
                let checked = versionOrApplicationFilter.showPlugins.includes(pluginRepository);
                let itemCaption = `Legacy V${pluginRepository} ${translation_1.translation.GENERAL__FILTER_PLUGINS__TITLE}`;
                if (checked) {
                    selectedCaptions.push(itemCaption);
                }
                return {
                    focus: common_1.FOCUSABLE,
                    iconType: dropDownMenu_1.eDropdownMenuItemIcon.checkbox,
                    caption: itemCaption,
                    className: `${checked ? "selected" : ""} ${i === 0 ? "separator legacy" : ""}`,
                    onClick: () => this.toggleRepository(pluginRepository),
                    checked: checked,
                    accessibility: { label: itemCaption, role: "checkbox" }
                };
            }));
        }
        if (items.length > 1) {
            let checked = selectedCaptions.length === items.length;
            items.push({
                focus: common_1.FOCUSABLE,
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.checkbox,
                caption: translation_1.translation.GENERAL__FILTER_ALL__TITLE,
                className: `${checked ? "selected" : ""} separator`,
                onClick: () => this.toggleAll(!checked),
                checked: checked,
                accessibility: { label: translation_1.translation.GENERAL__FILTER_ALL__TITLE, role: "checkbox" }
            });
            checked && selectedCaptions.push("");
        }
        if (selectedCaptions.length === items.length || selectedCaptions.length == 0) {
            selectedCaptions = [translation_1.translation.GENERAL__FILTER_ALL__TITLE];
        }
        if (this.props.showUpdates) {
            let updatesChecked = versionOrApplicationFilter.showUpdates;
            items.push({
                caption: "",
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.none,
                separatorItem: true
            }, {
                focus: common_1.FOCUSABLE,
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.checkbox,
                caption: translation_1.translation.GENERAL__FILTER_UPDATES__TITLE,
                className: `${updatesChecked ? "selected" : ""} separator`,
                onClick: () => this.toggleUpdates(!versionOrApplicationFilter.showUpdates),
                checked: updatesChecked,
                accessibility: { label: translation_1.translation.GENERAL__FILTER_UPDATES__TITLE, role: "checkbox" }
            });
        }
        if (this.props.showSecondLicenses) {
            let mainChecked = versionOrApplicationFilter.showMainLicenses;
            let secondChecked = versionOrApplicationFilter.showSecondLicenses;
            items.push({
                caption: "",
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.none,
                separatorItem: true
            }, {
                focus: common_1.FOCUSABLE,
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.checkbox,
                caption: translation_1.translation.GENERAL__FILTER_MAIN_LICENSES__TITLE,
                className: `${mainChecked ? "selected" : ""} separator`,
                onClick: () => this.toggleMainSecondLicenses(!versionOrApplicationFilter.showMainLicenses, versionOrApplicationFilter.showSecondLicenses),
                checked: mainChecked,
                accessibility: { label: translation_1.translation.GENERAL__FILTER_MAIN_LICENSES__TITLE, role: "checkbox" }
            }, {
                focus: common_1.FOCUSABLE,
                iconType: dropDownMenu_1.eDropdownMenuItemIcon.checkbox,
                caption: translation_1.translation.GENERAL__FILTER_SECOND_LICENSES__TITLE,
                className: `${secondChecked ? "selected" : ""}`,
                onClick: () => this.toggleMainSecondLicenses(versionOrApplicationFilter.showMainLicenses, !versionOrApplicationFilter.showSecondLicenses),
                checked: secondChecked,
                accessibility: { label: translation_1.translation.GENERAL__FILTER_SECOND_LICENSES__TITLE, role: "checkbox" }
            });
        }
        return {
            items,
            multiSelect: items.length > 1,
            caption: selectedCaptions.join(", ")
        };
    }
    toggleRepository(repositoryKey) {
        let filter = this.props.majorVersionFilter;
        let group = filter.group;
        let currentFilter = filter.versionOrApplication[group];
        let showPlugins;
        if (currentFilter.showPlugins.includes(repositoryKey)) {
            showPlugins = currentFilter.showPlugins.filter(k => k !== repositoryKey);
        }
        else {
            showPlugins = [...currentFilter.showPlugins, repositoryKey];
        }
        this.props.setFilter({
            ...filter,
            versionOrApplication: {
                ...filter.versionOrApplication, [group]: {
                    showPlugins: showPlugins,
                    showSoundGridApplications: currentFilter.showSoundGridApplications,
                    showPluginSubscriptions: currentFilter.showPluginSubscriptions,
                    showApplicationSubscriptions: currentFilter.showApplicationSubscriptions,
                    showUpdates: currentFilter.showUpdates,
                    showMainLicenses: currentFilter.showMainLicenses,
                    showSecondLicenses: currentFilter.showSecondLicenses
                }
            }
        });
    }
    toggleIsSoundGridApplication(showSoundGridApplications) {
        let filter = this.props.majorVersionFilter;
        let group = filter.group;
        let source = filter.versionOrApplication[group];
        this.props.setFilter({
            ...filter,
            versionOrApplication: {
                ...filter.versionOrApplication,
                [group]: {
                    showSoundGridApplications,
                    showPlugins: [...source.showPlugins],
                    showPluginSubscriptions: source.showPluginSubscriptions,
                    showApplicationSubscriptions: source.showApplicationSubscriptions,
                    showUpdates: source.showUpdates,
                    showMainLicenses: source.showMainLicenses,
                    showSecondLicenses: source.showSecondLicenses
                }
            }
        });
    }
    toggleShowSubscription(showSubscriptions) {
        let filter = this.props.majorVersionFilter;
        let group = filter.group;
        let source = filter.versionOrApplication[group];
        let newFilter = {
            ...filter,
            versionOrApplication: {
                ...filter.versionOrApplication,
                [group]: {
                    showPluginSubscriptions: showSubscriptions && this.props.showPluginSubscriptions,
                    showApplicationSubscriptions: showSubscriptions && this.props.showApplicationSubscriptions,
                    showSoundGridApplications: source.showSoundGridApplications,
                    showPlugins: [...source.showPlugins],
                    showUpdates: source.showUpdates,
                    showMainLicenses: source.showMainLicenses,
                    showSecondLicenses: source.showSecondLicenses
                }
            }
        };
        this.props.setFilter(newFilter);
    }
    toggleUpdates(showUpdates) {
        let filter = this.props.majorVersionFilter;
        let group = filter.group;
        let source = filter.versionOrApplication[group];
        let newFilter = {
            ...filter,
            versionOrApplication: {
                ...filter.versionOrApplication,
                [group]: {
                    showPluginSubscriptions: source.showPluginSubscriptions,
                    showApplicationSubscriptions: source.showApplicationSubscriptions,
                    showSoundGridApplications: source.showSoundGridApplications,
                    showPlugins: [...source.showPlugins],
                    showUpdates,
                    showMainLicenses: source.showMainLicenses,
                    showSecondLicenses: source.showSecondLicenses,
                }
            }
        };
        this.props.setFilter(newFilter);
    }
    toggleMainSecondLicenses(showMainLicenses, showSecondLicenses) {
        let filter = this.props.majorVersionFilter;
        let group = filter.group;
        let source = filter.versionOrApplication[group];
        let newFilter = {
            ...filter,
            versionOrApplication: {
                ...filter.versionOrApplication,
                [group]: {
                    showPluginSubscriptions: source.showPluginSubscriptions,
                    showApplicationSubscriptions: source.showApplicationSubscriptions,
                    showSoundGridApplications: source.showSoundGridApplications,
                    showPlugins: [...source.showPlugins],
                    showUpdates: source.showUpdates,
                    showMainLicenses: showMainLicenses && this.props.showMainLicenses,
                    showSecondLicenses: showSecondLicenses && this.props.showSecondLicenses,
                }
            }
        };
        this.props.setFilter(newFilter);
    }
    toggleAll(showAll) {
        let filter = this.props.majorVersionFilter;
        let group = filter.group;
        let source = filter.versionOrApplication[group];
        let newFilter = {
            ...filter,
            versionOrApplication: {
                ...filter.versionOrApplication,
                [group]: {
                    showPluginSubscriptions: showAll && this.props.showPluginSubscriptions,
                    showApplicationSubscriptions: showAll && this.props.showApplicationSubscriptions,
                    showSoundGridApplications: showAll && this.props.showSoundGridApplications,
                    showPlugins: (showAll) ? this.props.showPlugins : [],
                    showUpdates: source.showUpdates,
                    showMainLicenses: source.showMainLicenses,
                    showSecondLicenses: source.showSecondLicenses
                }
            }
        };
        this.props.setFilter(newFilter);
    }
}
exports.ProductTypeFilter = ProductTypeFilter;
