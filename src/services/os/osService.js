"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.osService = void 0;
const utils_1 = require("../utils");
class OSService {
    init(behaviour) {
        this.behaviour = behaviour;
        (0, utils_1.globalize)(this);
    }
    get wavesSharedDataPath() {
        return this.behaviour.wavesSharedDataPath;
    }
    get wavesPreferencePath() {
        return this.behaviour.wavesPreferencePath;
    }
    get wavesLogsPath() {
        return this.behaviour.wavesLogsPath;
    }
    get wavesSoftwareRootPath() {
        return this.behaviour.wavesSoftwareRootPath;
    }
    get wavesOnlineIndexPath() {
        return this.behaviour.wavesOnlineIndexPath;
    }
    get osType() {
        return this.behaviour.osType;
    }
    get osArchitecture() {
        return this.behaviour.osArchitecture;
    }
    get newLineSeparator() {
        return this.behaviour.newLineSeparator;
    }
    get osVersion() {
        return this.behaviour.osVersion;
    }
    get wavesUserCachePath() {
        return this.behaviour.wavesUserCachePath;
    }
    get wavesDataPath() {
        return this.behaviour.wavesDataPath;
    }
    get appDataPath() {
        return this.behaviour.appDataPath;
    }
    get appPath() {
        return this.behaviour.appPath;
    }
    get dumpPath() {
        return this.behaviour.dumpPath;
    }
    get documentsPath() {
        return this.behaviour.documentsPath;
    }
    get desktopPath() {
        return this.behaviour.desktopPath;
    }
    get homePath() {
        return this.behaviour.homePath;
    }
    get internalCachePath() {
        return this.behaviour.internalCachePath;
    }
    concatPath(...paths) {
        return this.behaviour.concatPath.apply(this, paths);
    }
    normalizePath(path) {
        return this.behaviour.normalizePath(path);
    }
    exists(path) {
        return this.behaviour.exists(path);
    }
    existsSync(path) {
        return this.behaviour.existsSync(path);
    }
    isRootMounted(path) {
        return this.behaviour.isRootMounted(path);
    }
    readFile(path) {
        return this.behaviour.readFile(path);
    }
    readFileWithOffset(path, startIndex) {
        return this.behaviour.readFileWithOffset(path, startIndex);
    }
    readFileSync(path) {
        return this.behaviour.readFileSync(path);
    }
    copyFile(from, to) {
        return this.behaviour.copyFile(from, to);
    }
    get externalResourcesPath() {
        return this.behaviour.externalResourcesPath;
    }
    writeFile(path, content) {
        return this.behaviour.writeFile(path, content);
    }
    writeFileSync(path, content, options) {
        return this.behaviour.writeFileSync(path, content, options);
    }
    deleteSync(path) {
        return this.behaviour.deleteSync(path);
    }
    makePath(path) {
        return this.behaviour.makePath(path);
    }
    readJson(path) {
        return this.behaviour.readJson(path);
    }
    readJsonSync(path) {
        return this.behaviour.readJsonSync(path);
    }
    writeJson(path, content) {
        return this.behaviour.writeJson(path, content);
    }
    makePathSync(path) {
        return this.behaviour.makePathSync(path);
    }
    extractDirectory(path) {
        return this.behaviour.extractDirectory(path);
    }
    extractName(path) {
        return this.behaviour.extractName(path);
    }
    extractExtension(path) {
        return this.behaviour.extractExtension(path);
    }
    isPathWritable(path) {
        return this.behaviour.isPathWritable(path);
    }
    makeWritable(path) {
        return this.behaviour.makeWritable(path);
    }
    getShellVersion() {
        return this.behaviour.getShellVersion();
    }
    reboot(silent) {
        return this.behaviour.reboot(silent);
    }
    closeApp(relaunch) {
        return this.behaviour.closeApp(relaunch);
    }
    get osSupported() {
        return this.behaviour.osSupported;
    }
    getSizeGB(path) {
        return this.behaviour.getSizeGB(path);
    }
    getFileInfo(path) {
        return this.behaviour.getFileInfo(path);
    }
    getFileInfoSync(path) {
        return this.behaviour.getFileInfoSync(path);
    }
    search(...patterns) {
        return this.behaviour.search(...patterns);
    }
    searchSync(...patterns) {
        return this.behaviour.searchSync(...patterns);
    }
    get userInfo() {
        return this.behaviour.userInfo;
    }
    get osName() {
        return this.behaviour.osName;
    }
    get osDescription() {
        return this.behaviour.osDescription;
    }
    get osTempPath() {
        return this.behaviour.osTempPath;
    }
    get metadata() {
        return this.behaviour.metadata;
    }
    get hostType() {
        return this.behaviour.hostType;
    }
    createSysInfo() {
        return this.behaviour.createSysInfo();
    }
    toBase64(str) {
        return this.behaviour.toBase64(str);
    }
    fromBase64(str) {
        return this.behaviour.fromBase64(str);
    }
    bringAppToFocus() {
        return this.behaviour.bringAppToFocus();
    }
}
exports.osService = new OSService();
