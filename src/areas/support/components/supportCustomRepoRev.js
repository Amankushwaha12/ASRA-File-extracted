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
Object.defineProperty(exports, "__esModule", { value: true });
const React = __importStar(require("react"));
const translation_1 = require("../../../services/translation/translation");
const InstlWrapper_1 = require("../../../services/instl/InstlWrapper");
const common_1 = require("../../../services/instl/common");
const SupportCustomRepoRev = (props) => {
    let wantedRepoRev = InstlWrapper_1.instlWrapper.getRepoRev(props.majorRepositoryVersion);
    let latestRepoRev = InstlWrapper_1.instlWrapper.getLatestRepoRev(props.majorRepositoryVersion);
    if (wantedRepoRev === common_1.LATEST_REPO_REV && wantedRepoRev !== latestRepoRev) {
        wantedRepoRev = latestRepoRev;
    }
    return React.createElement("div", { className: "systemInformationVersion row" },
        React.createElement("label", { className: "caption" },
            translation_1.translation.SUPPORT__REPOSITORY_VERSION__TITLE,
            " ",
            props.majorRepositoryVersion.toString()),
        React.createElement("label", null,
            translation_1.translation.SUPPORT__LATEST_REPOSITORY_REVISION__TITLE,
            " ",
            latestRepoRev.toString(),
            ", ",
            translation_1.translation.SUPPORT__WANTED_REPOSITORY_REVISION__TITLE,
            " ",
            wantedRepoRev.toString()));
};
exports.default = React.memo(SupportCustomRepoRev);
