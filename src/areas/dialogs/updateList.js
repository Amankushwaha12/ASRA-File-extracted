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
const React = __importStar(require("react"));
const types_1 = require("../../services/dialog/types");
const common_1 = require("../../services/version/common");
const utils_1 = require("../../services/utils");
const translation_1 = require("../../services/translation/translation");
const types_2 = require("../../products/types");
const simpleDialogButton_1 = require("./simpleDialogButton");
const types_3 = require("../../services/configuration/central/types");
const utils_2 = require("../utils");
const common_2 = require("../shared/common");
const requiredSpaceValidationProps_1 = __importDefault(require("../shared/controls/requiredSpaceValidationProps"));
const classnames_1 = __importDefault(require("classnames"));
const UpdateList = (props) => {
    const showNewContent = (props.newContent?.length ?? 0) > 0;
    const showBinaryUpdates = (props.binaryUpdates?.length ?? 0) > 0;
    const showAtbUpdates = (props.atbUpdates?.length ?? 0) > 0;
    const newContentTitle = (props.newContent?.every(p => [types_3.eSubscriptionTier.partial, types_3.eSubscriptionTier.full].includes(p.sbsTierType)))
        ? translation_1.translation.UPDATE__NEW_VERSION__TITLE
        : translation_1.translation.UPDATE__NEW_CONTENT__TITLE;
    const ariaLiveRef = React.createRef();
    const narrateLoading = () => {
        if (ariaLiveRef.current) {
            ariaLiveRef.current.innerText = translation_1.translation.UPDATE__ACCESSIBILITY_LOADING;
        }
    };
    let binaryUpdates = [];
    if (props.binaryUpdates) {
        props.binaryUpdates.forEach((current, index) => {
            if (index > 0) {
                let previous = props.binaryUpdates[index - 1];
                if (previous.name === current.name) {
                    if (current.majorVersion > previous.majorVersion) {
                        binaryUpdates[binaryUpdates.length - 1] = current;
                    }
                    else {
                    }
                }
                else {
                    binaryUpdates.push(current);
                }
            }
            else {
                binaryUpdates.push(current);
            }
        });
    }
    return React.createElement(React.Fragment, null,
        React.createElement("div", { className: "updatesArea", key: "scrollable", tabIndex: common_2.TAB_INDEX_AUTO, role: "region", onFocus: () => narrateLoading() },
            showNewContent &&
                React.createElement(UpdateListWithTitle, { key: "newContent", title: newContentTitle, products: props.newContent }),
            (showBinaryUpdates || showAtbUpdates) &&
                React.createElement(UpdateListWithTitle, { key: "binaryUpdate", title: translation_1.translation.UPDATE__UPDATES__TITLE, products: binaryUpdates }, showAtbUpdates && React.createElement(AtbUpdateList, { updates: props.atbUpdates }))),
        React.createElement("div", { className: "actions" },
            props.validateSpaceResult && !props.validateSpaceResult.isValid &&
                React.createElement(requiredSpaceValidationProps_1.default, { validationResult: props.validateSpaceResult, containerClassName: "warning" }),
            React.createElement(simpleDialogButton_1.SimpleDialogButton, { caption: props.continueButtonCaption ?? translation_1.translation.UPDATE__CLOSE__BUTTON, onClick: () => props.close({ resultType: types_1.eDialogResult.ok }), autoFocus: true, className: "" })),
        React.createElement("div", { className: "screenReaderOnly", "aria-live": "polite", ref: ariaLiveRef }));
};
const UpdateListWithTitle = (props) => React.createElement(React.Fragment, null,
    React.createElement("label", { className: "listTitle", key: props.title }, props.title),
    React.createElement("ul", { className: "list newContent", key: props.title + "_list" },
        props.children,
        props.products.sort((a, b) => a.name.localeCompare(b.name)).map((p, i) => React.createElement("li", { key: `${p.name}_${i}` },
            React.createElement(UpdateListProduct, { product: p })))));
const AtbUpdateList = (props) => props.updates.sort((a, b) => a[1].name.localeCompare(b[1].name)).map((p, i) => React.createElement("li", { key: `${p[1].name}_${i}_atb` },
    React.createElement(UpdateListProduct, { product: p[0], newProduct: p[1] })));
const UpdateListProduct = (props) => {
    let currentVersion = props.product.installations.find(i => i.installedVersion.major > 0);
    let toVersion = (props.newProduct ? props.newProduct : props.product).serverVersion.binaryVersion;
    let blockingUpdate = props.product.availability !== types_2.eAvailability.internal && (0, utils_2.preventSpecialProductsInstallation)(props.product.isVmRequired, props.product.isAioRequired, props.product.isAioAllowed, props.product.isVenueAllowed);
    let updateFromToText;
    let updateLabel;
    if (currentVersion && currentVersion.installedVersion && toVersion) {
        updateFromToText = `${(0, common_1.versionToString)(currentVersion.installedVersion)} > ${(0, common_1.versionToString)(toVersion)}`;
        updateLabel = (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__UPDATES_FROM_TO_TITLE__ACCESSIBILITY, props.product.name, (0, common_1.versionToString)(currentVersion.installedVersion), (0, common_1.versionToString)(toVersion));
    }
    else if (toVersion) {
        updateFromToText = (0, common_1.versionToString)(toVersion);
        updateLabel = (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__UPDATES_TO_TITLE__ACCESSIBILITY, updateFromToText);
    }
    else if ([types_3.eSubscriptionTier.partial, types_3.eSubscriptionTier.full].includes(props.product.sbsTierType) ||
        props.product.serverVersion.licenseVersion) {
        updateFromToText = (0, utils_1.stringFormat)(translation_1.translation.UPDATE__MAJOR_VERSION, props.product.repositoryKey.toString());
        updateLabel = (0, utils_1.stringFormat)(translation_1.translation.PRODUCTS__UPDATES_TO_TITLE__ACCESSIBILITY, updateFromToText);
    }
    else {
        updateFromToText = "*";
        updateLabel = translation_1.translation.PRODUCTS__UPDATES_ALL_TITLE__ACCESSIBILITY;
    }
    return React.createElement(React.Fragment, null,
        React.createElement("label", { className: "name", "aria-label": updateLabel }, props.product.name),
        React.createElement("label", { className: (0, classnames_1.default)("details", { blocked: blockingUpdate }), "aria-hidden": true }, updateFromToText));
};
exports.default = UpdateList;
