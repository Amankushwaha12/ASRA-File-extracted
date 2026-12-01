"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OfflineInstaller = void 0;
const React = __importStar(require("react"));
const classnames_1 = __importDefault(require("classnames"));
const roundedCheckbox_1 = require("../../shared/controls/roundedCheckbox");
const utils_1 = require("../../../services/utils");
const devicesService_1 = require("../../../services/devices/devicesService");
const componentDecorators_1 = require("../../shared/componentDecorators");
const types_1 = require("../../../services/os/types");
const osService_1 = require("../../../services/os/osService");
const openExternal_1 = require("../../../services/externalProcess/openExternal");
const types_2 = require("../../../services/instl/types");
const translation_1 = require("../../../services/translation/translation");
const centralSettings_1 = require("../../../services/configuration/central/centralSettings");
const common_1 = require("../../../services/version/common");
const common_2 = require("../../shared/common");
const osProductCount_1 = __importDefault(require("./osProductCount"));
const deviceIcon_1 = __importDefault(require("../../shared/devices/deviceIcon"));
const openCloseToggle_1 = __importDefault(require("../../shared/icons/openCloseToggle"));
const offlineInstallerProduct_1 = __importDefault(require("./offlineInstallerProduct"));
const offlineInstallerInfo_1 = __importDefault(require("./offlineInstallerInfo"));
class OfflineInstaller extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            expanded: true
        };
    }
    render() {
        let installer = this.props.installerWrapper.installer;
        let filterWithText = { ...this.props.filter, freeText: this.props.freeText };
        let macProducts = this.props.installerWrapper.macProducts.getProducts(filterWithText);
        let windowsProducts = this.props.installerWrapper.windowsProducts.getProducts(filterWithText);
        let currentOSProducts = osService_1.osService.osType === types_1.eOSType.mac ? this.props.installerWrapper.macProducts : this.props.installerWrapper.windowsProducts;
        let checkAllSelected = !currentOSProducts.hasUnselectedWithCurrentFilter();
        let supportedInstaller = OfflineInstaller.isInstallerSupported(installer);
        let disabled = this.props.disabled || !supportedInstaller;
        let hideSelectAll = disabled || currentOSProducts.isEmptyWithCurrentFilter();
        let classes = (0, classnames_1.default)("installer", { disabled, unsupported: !supportedInstaller });
        let deviceName = devicesService_1.devicesService.getDeviceNickname(installer.device);
        let accessibility = { label: (0, utils_1.stringFormat)(translation_1.translation.OFFLINE_INSTALLER__SELECT_ALL_TITLE__ACCESSIBILITY, deviceName) };
        let toggleStatusTitle = this.state.expanded ? translation_1.translation.GENERAL__HIDE_TITLE__ACCESSIBILITY : translation_1.translation.GENERAL__SHOW_TITLE__ACCESSIBILITY;
        return React.createElement("div", { "data-installer-path": installer.folder, className: `container ${this.state.expanded ? "expanded" : "collapsed"}` },
            React.createElement("div", { className: classes, onClick: e => this.onToggleExpanded(e) },
                !hideSelectAll &&
                    React.createElement(roundedCheckbox_1.RoundedCheckbox, { checked: checkAllSelected, onClick: () => this.onSelectAllClick(), accessibility: accessibility, focus: common_2.FOCUSABLE }),
                React.createElement(deviceIcon_1.default, { className: "deviceIcon", deviceType: installer.device.type, circle: true }),
                React.createElement("label", { className: "deviceName" }, deviceName),
                React.createElement(offlineInstallerInfo_1.default, { installer: installer, onPathClick: (e) => this.onPathClick(e), supportedInstaller: supportedInstaller }),
                React.createElement("div", { className: "include" }, OfflineInstaller.renderProductCounts(installer)),
                React.createElement(openCloseToggle_1.default, { open: !this.state.expanded, accessibility: { label: (0, utils_1.stringFormat)(translation_1.translation.OFFLINE_INSTALLER__PRODUCT_LIST_TITLE__ACCESSIBILITY, toggleStatusTitle, deviceName, installer.metadata.title) } })),
            this.state.expanded && this.renderProducts(macProducts, windowsProducts, disabled));
    }
    renderProducts(macProducts, windowsProducts, disabled) {
        let mac = this.renderProductsByOS(types_1.eOSType.mac, macProducts, disabled);
        let windows = this.renderProductsByOS(types_1.eOSType.windows, windowsProducts, disabled);
        if (osService_1.osService.osType === types_1.eOSType.mac) {
            return React.createElement(React.Fragment, null,
                mac,
                windows);
        }
        else {
            return React.createElement(React.Fragment, null,
                windows,
                mac);
        }
    }
    renderProductsByOS(forOS, products, disabled) {
        let osString = types_1.eOSType[forOS];
        return React.createElement("ul", { className: "installerProducts", key: osString }, products.map(p => React.createElement("li", { key: `${osString}_${p.metadata.key}`, hidden: !p.metadata.filterHit },
            React.createElement(offlineInstallerProduct_1.default, { productWithMetaData: p, shouldHandleLicenses: this.props.shouldHandleLicenses, installerWrapper: this.props.installerWrapper, onProductClick: this.props.onProductClick, onRelatedProductClick: this.props.onRelatedProductClick, forOS: forOS, disabled: disabled }))));
    }
    static renderProductCounts(installer) {
        return React.createElement(React.Fragment, null,
            installer.macProducts.length > 0 &&
                React.createElement(osProductCount_1.default, { count: installer.macProducts.length, osType: types_1.eOSType.mac }),
            installer.winProducts.length > 0 &&
                React.createElement(osProductCount_1.default, { count: installer.winProducts.length, osType: types_1.eOSType.windows }));
    }
    onToggleExpanded(_) {
        this.setState({ ...this.state, expanded: !this.state.expanded });
    }
    onSelectAllClick() {
        this.props.toggleSelectAll(this.props.installerWrapper);
    }
    onPathClick(_) {
        openExternal_1.openExternal.browse(this.props.installerWrapper.installer.folder);
    }
    static isInstallerSupported(installer) {
        let installLegacyVersionAnyway = centralSettings_1.centralSettings.legacyProducts.filter(repo => repo[osService_1.osService.osType].canInstallAnyway).map(repo => repo.repositoryKey);
        let products = osService_1.osService.osType === types_1.eOSType.mac ? installer.macProducts : installer.winProducts;
        if (products.some(p => installLegacyVersionAnyway.includes(p.repositoryKey))) {
            return true;
        }
        return installer.metadata?.installEngineType === types_2.eInstallEngineType.latest ||
            osService_1.osService.osType !== types_1.eOSType.mac ||
            !centralSettings_1.centralSettings.legacyProducts[0][types_1.eOSType.mac].max ||
            (0, common_1.compareVersions)(centralSettings_1.centralSettings.legacyProducts[0][types_1.eOSType.mac].max, osService_1.osService.osVersion) >= 0;
    }
}
exports.OfflineInstaller = OfflineInstaller;
__decorate([
    componentDecorators_1.stopEvent
], OfflineInstaller.prototype, "onToggleExpanded", null);
__decorate([
    componentDecorators_1.stopEvent
], OfflineInstaller.prototype, "onPathClick", null);
