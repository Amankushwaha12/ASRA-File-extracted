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
const react_1 = require("react");
const types_1 = require("../../services/dialog/types");
const translation_1 = require("../../services/translation/translation");
const osService_1 = require("../../services/os/osService");
const common_1 = require("../../services/version/common");
const centralSettings_1 = require("../../services/configuration/central/centralSettings");
const utils_1 = require("../../services/utils");
const externalLink_1 = require("../shared/links/externalLink");
const simpleDialogButton_1 = require("./simpleDialogButton");
const wavesData_1 = require("../../services/configuration/waves/wavesData");
const tour_1 = require("../tour/tour");
const types_2 = require("../tour/types");
const dialogConfirmation_1 = __importDefault(require("./dialogConfirmation"));
const UnsupportedOS = (props) => {
    let title = `${translation_1.translation.VALIDATION__UNSUPPORTED_OS__YOU_ARE_USING__TITLE} ${osService_1.osService.osName} ${(0, utils_1.trimTrailingZeros)((0, common_1.versionMajorMinorFixToString)(osService_1.osService.osVersion))}`;
    let unsupportedRepositoryVersions = props.unsupportedRepositories || [centralSettings_1.centralSettings.onlineProducts.at(-1).repositoryKey];
    let continueButtonCaption = translation_1.translation.VALIDATION__UNSUPPORTED_OS__VALIDATION__CONTINUE;
    let useSingularVerb = unsupportedRepositoryVersions.length === 1;
    let verb = translation_1.translation.VALIDATION__UNSUPPORTED_OS__USE_WAVES_CENTRAL_TO_INSTALL_ARG2__SINGLE;
    let range = useSingularVerb ? `${unsupportedRepositoryVersions[0]}` : `${unsupportedRepositoryVersions.at(-1)} - ${unsupportedRepositoryVersions.at(0)}`;
    let message = (0, utils_1.stringFormat)(props.showGetCompatibleVersion ? translation_1.translation.VALIDATION__UNSUPPORTED_OS__ARG1_PLUGINS_ARG2_NOT_COMPATIBLE_ON_THIS_OPERATING_SYSTEM__MESSAGE
        : translation_1.translation.VALIDATION__UNSUPPORTED_OS__ARG1_PLUGINS_ARG2_NOT_SUPPORTED_ON_THIS_OPERATING_SYSTEM__MESSAGE, range, verb);
    let messageChildren = React.createElement(externalLink_1.MemoizedExternalLink, { uri: wavesData_1.wavesData.installProductsSystemRequirements, className: "systemRequirements", description: translation_1.translation.VALIDATION__UNSUPPORTED_OS__SEE_SYSTEM_REQUIREMENTS__LINK });
    let abortAction = () => {
        tour_1.tourService.handleDrawerAction(types_2.eDrawerActionPhase.eAction);
        props.close({ resultType: types_1.eDialogResult.cancel, resultObject: { aborted: true } });
    };
    let actionChildren = React.createElement(simpleDialogButton_1.SimpleDialogButton, { caption: props.showGetCompatibleVersion ? translation_1.translation.VALIDATION__UNSUPPORTED_OS__VALIDATION__GET_COMPATIBLE_VERSION
            : translation_1.translation.VALIDATION__UNSUPPORTED_OS__VALIDATION__ABORT, onClick: () => abortAction(), className: props.showGetCompatibleVersion ? "getCompatibleVersion" : "abort", autoFocus: true });
    let captionClassName = "nondescript";
    (0, react_1.useEffect)(() => {
        tour_1.tourService.handleDrawerAction(types_2.eDrawerActionPhase.eWarning);
    });
    return React.createElement(dialogConfirmation_1.default, { iconUri: "dialogs/notice.svg", title: title, message: message, messageChildren: messageChildren, captionClassName: captionClassName, caption: continueButtonCaption, actionChildren: actionChildren, ...props, exitTour: props.showGetCompatibleVersion });
};
exports.default = UnsupportedOS;
