"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionData = void 0;
const common_1 = require("./common");
const centralRemoteConfiguration_1 = require("../services/configuration/remote/centralRemoteConfiguration");
class SessionData {
    constructor(persistenceBehaviour) {
        this.persistenceBehaviour = persistenceBehaviour;
        this.backingFields = { ...common_1.EMPTY_SESSION_DATA };
    }
    static async create(persistenceBehaviour) {
        let result = new SessionData(persistenceBehaviour);
        await result.loadStoredSession();
        return result;
    }
    static createBlank() {
        return new SessionData();
    }
    async loadStoredSession() {
        let storedSession = await this.persistenceBehaviour.load(SessionData.getKey());
        if (storedSession) {
            this.update(storedSession);
        }
    }
    get username() {
        return this.backingFields.username;
    }
    get userGuid() {
        return this.backingFields.userGuid;
    }
    get timeToken() {
        return this.backingFields.timeToken;
    }
    get loggedIn() {
        return this.backingFields.loggedIn;
    }
    update(newSessionData) {
        this.backingFields = { ...newSessionData };
    }
    save() {
        this.persistenceBehaviour.saveSync(SessionData.getKey(), this.backingFields);
    }
    static getKey() {
        let result = "SessionData";
        if (!centralRemoteConfiguration_1.centralRemoteConfiguration.isDefault) {
            result = `${centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri}_${result}`;
        }
        return result;
    }
}
exports.SessionData = SessionData;
