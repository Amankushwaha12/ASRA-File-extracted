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
Object.defineProperty(exports, "__esModule", { value: true });
exports.SettingsCustomRepoRev = void 0;
const React = __importStar(require("react"));
const common_1 = require("../../../services/instl/common");
const InstlWrapper_1 = require("../../../services/instl/InstlWrapper");
const componentDecorators_1 = require("../../shared/componentDecorators");
const session_1 = require("../../../session/session");
const logger_1 = require("../../../services/log/logger");
const keyNames_1 = require("../../shared/keyNames");
class SettingsCustomRepoRev extends React.Component {
    constructor(props) {
        super(props);
        this.state = {};
    }
    render() {
        let customRepository = `teCustomRepository${this.props.repositoryKey}`;
        return React.createElement("input", { id: customRepository, type: "number", onBlur: e => this.onCustomRepositoryExit(e), min: common_1.LATEST_REPO_REV, onKeyDown: e => SettingsCustomRepoRev.onCustomRepositoryKeyDown(e), onKeyUp: e => this.onCustomRepositoryKeyup(e), defaultValue: InstlWrapper_1.instlWrapper.getRepoRev(this.props.repositoryKey).toString(), onFocus: e => this.onCustomRepositoryFocus(e) });
    }
    async onCustomRepositoryExit(e) {
        await this.trySetCustomRepositoryVersion(e.currentTarget.value);
    }
    static onCustomRepositoryKeyDown(e) {
        if (e.key === keyNames_1.keyNames.enter) {
            e.preventDefault();
            e.stopPropagation();
        }
    }
    onCustomRepositoryFocus(e) {
        e.target?.select();
    }
    async onCustomRepositoryKeyup(e) {
        if (e.key !== keyNames_1.keyNames.enter) {
            return;
        }
        e.preventDefault();
        await this.trySetCustomRepositoryVersion(e.currentTarget.value);
    }
    async trySetCustomRepositoryVersion(elementValue) {
        try {
            let number = Number.parseInt(elementValue);
            if (isNaN(number) || number < 0) {
                number = -1;
            }
            if (InstlWrapper_1.instlWrapper.getRepoRev(this.props.repositoryKey) === number) {
                return;
            }
            InstlWrapper_1.instlWrapper.setRepoRev(this.props.repositoryKey, number);
            if (session_1.session.currentlyLoggedIn) {
                await session_1.session.refresh("RepRev changed");
            }
            else {
                await session_1.session.login();
            }
        }
        catch (e) {
            logger_1.logger.warn("SettingsCustomRepoRev::trySetCustomRepositoryVersion invalid repository number");
        }
    }
}
exports.SettingsCustomRepoRev = SettingsCustomRepoRev;
__decorate([
    componentDecorators_1.stopEvent
], SettingsCustomRepoRev.prototype, "onCustomRepositoryExit", null);
__decorate([
    componentDecorators_1.stopEvent
], SettingsCustomRepoRev.prototype, "onCustomRepositoryFocus", null);
