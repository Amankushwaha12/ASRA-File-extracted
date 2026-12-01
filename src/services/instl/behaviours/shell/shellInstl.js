"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShellInstl = void 0;
const lodash_1 = require("lodash");
const types_1 = require("../../types");
const shellProcess_1 = require("../../../externalProcess/shellProcess");
const connection_1 = require("../../../network/connection");
const logger_1 = require("../../../log/logger");
const appInformationService_1 = require("../../../appInformation/appInformationService");
const types_2 = require("./types");
const promiseFactory_1 = require("../../../async/promiseFactory");
const osService_1 = require("../../../os/osService");
const InstlWrapper_1 = require("../../InstlWrapper");
const common_1 = require("../../../version/common");
const types_3 = require("../../../async/types");
const translation_1 = require("../../../translation/translation");
const common_2 = require("../../../../products/common");
const types_4 = require("../../../types");
const common_3 = require("../../common");
const centralSettings_1 = require("../../../configuration/central/centralSettings");
const common_4 = require("../../../progress/common");
const types_5 = require("../../../centralProcesses/types");
const shellInstlProcessProgressHandler_1 = require("./progress/shellInstlProcessProgressHandler");
const common_5 = require("../../../offlineInstaller/common");
const utils_1 = require("../../../utils");
const common_6 = require("./common");
const shellInstlProcess_1 = require("./processes/shellInstlProcess");
const chainedInstlActions_1 = require("./actions/chainedInstlActions");
const instlActionFactory_1 = require("./actions/instlActionFactory");
const decorators_1 = require("../../../decorators/decorators");
const centralRemoteConfiguration_1 = require("../../../configuration/remote/centralRemoteConfiguration");
const types_6 = require("../../../os/types");
const elevatedProcess_1 = require("../../../externalProcess/elevatedProcess");
const pipeErrorParser_1 = require("../../errorParsers/pipeErrorParser");
const userActionErrorParser_1 = require("../../errorParsers/userActionErrorParser");
const windowsLockingProcessErrorParser_1 = require("../../errorParsers/windowsLockingProcessErrorParser");
const showStoppersErrorParser_1 = require("../../errorParsers/showStoppersErrorParser");
const downloadErrorParser_1 = require("../../errorParsers/downloadErrorParser");
const majorStageParser_1 = require("../../errorParsers/majorStageParser");
const samplesDownloadErrorParser_1 = require("../../errorParsers/samplesDownloadErrorParser");
const offlineInstallErrorParser_1 = require("../../errorParsers/offlineInstallErrorParser");
const session_1 = require("../../../../session/session");
const urlErrorParser_1 = require("../../errorParsers/urlErrorParser");
class ShellInstl {
    static get domainName() {
        return centralRemoteConfiguration_1.centralRemoteConfiguration.apiBaseUri.replace("https://", "");
    }
    static async parseReportVersionResultFile(repositoryKey, path) {
        let reportedVersionsArray = await osService_1.osService.readJson(path);
        return (0, common_6.parseReportVersionResult)(repositoryKey, reportedVersionsArray);
    }
    static getUniqueGuidsFromProducts(products) {
        let guidsCollection = products.flatMap(product => product.guids.filter(guid => guid !== common_3.INSTL_NO_VALUE));
        return (0, lodash_1.uniq)(guidsCollection).sort();
    }
    async getVersion() {
        return (0, common_1.extractVersionFromString)(await shellProcess_1.shellProcess.start(`"${(0, common_6.getInstlBinaryPath)(types_1.eInstallEngineType.latest)}" version`));
    }
    async reportVersions(sessionData) {
        try {
            let targetVersions = [...centralSettings_1.centralSettings.onlineProducts.map(o => o.repositoryKey)];
            let indexMetadata = await ShellInstl.getIndexMetadata(sessionData, targetVersions);
            let reportVersionAction = targetVersions
                .filter(tv => osService_1.osService.existsSync(osService_1.osService.concatPath(osService_1.osService.wavesSharedDataPath, "Central", `V${tv}`, "require.yaml")))
                .map(v => instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.reportVersions, types_1.eInstallEngineType.latest, ShellInstl.domainName, indexMetadata.InstlUrlAccessParameters, v));
            for (let version of targetVersions) {
                await this.updateIndexIfNecessary(version, osService_1.osService.wavesOnlineIndexPath);
            }
            let promises = [];
            for (let rva of reportVersionAction.sort((a, b) => a.repositoryMajorVersion - b.repositoryMajorVersion)) {
                promises.push(this.runReportVersionAction(rva));
            }
            return (0, utils_1.arrayJoiner)(await (0, promiseFactory_1.whenAll)(promises));
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::reportVersions failed`, types_4.CentralError.parse(e));
            return await (0, promiseFactory_1.reject)(e);
        }
    }
    async uninstall(process) {
        let result = ShellInstl.getDefaultResultFromProcess(process);
        let started = new Date();
        process.onProgress.notify({
            progress: common_4.INDECISIVE_PROGRESS,
            title: process.processMessage,
            description: translation_1.translation.PROGRESS__COLLECTING_PRODUCTS_INFORMATION_MESSAGE,
            status: types_3.eProgressStatus.pending,
            canBeCancelled: types_3.eProgressCanBeCancelled.yes
        });
        try {
            let productByInstallEngine = (0, common_6.getProductsGroupedByEngineAndMajorVersion)(process.products);
            let unloadProcessesAction = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.unloadProcesses, types_1.eInstallEngineType.latest, ShellInstl.domainName, null, common_2.RepairProduct.version);
            let actions = [unloadProcessesAction];
            for (let uninstallGroup of productByInstallEngine) {
                let action = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.uninstall, uninstallGroup.installEngine, ShellInstl.domainName, null, uninstallGroup.majorVersion);
                action.withProducts(ShellInstl.getUniqueGuidsFromProducts(uninstallGroup.products));
                actions.push(action);
                await this.updateIndexIfNecessary(uninstallGroup.majorVersion, osService_1.osService.wavesOnlineIndexPath);
            }
            if (process.clearDawCache) {
                let clearDawCacheAction = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.clearDawCache, types_1.eInstallEngineType.latest, ShellInstl.domainName, null, common_2.RepairProduct.version);
                clearDawCacheAction.setExternalDataFolder();
                actions.push(clearDawCacheAction);
            }
            result = await this.runProcessWithVersionOrganizerAndPostScript(process, actions, result, 1);
        }
        catch (e) {
            result = ShellInstl.handledUncaughtErrorInProcess(process, e, started);
        }
        return result;
    }
    async onlineSyncCopy(process) {
        let result = ShellInstl.getDefaultResultFromProcess(process);
        let started = new Date();
        process.onProgress.notify({
            progress: common_4.INDECISIVE_PROGRESS,
            title: process.processMessage,
            description: translation_1.translation.PROGRESS__COLLECTING_PRODUCTS_INFORMATION_MESSAGE,
            status: types_3.eProgressStatus.pending,
            canBeCancelled: types_3.eProgressCanBeCancelled.yes
        });
        try {
            let productGroups = (0, common_6.getOnlineProductsGroupedMajorVersion)(process.products);
            let indexMetadata = await ShellInstl.getIndexMetadata(process.sessionData, productGroups.map(pg => pg.majorVersion));
            process.onProgress.notify({
                progress: common_4.INDECISIVE_PROGRESS,
                title: process.processMessage,
                description: translation_1.translation.PROGRESS__PREPARING_FOR_SYNC_MESSAGE,
                status: types_3.eProgressStatus.running,
                canBeCancelled: types_3.eProgressCanBeCancelled.yes
            });
            let unloadProcessesAction = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.unloadProcesses, types_1.eInstallEngineType.latest, ShellInstl.domainName, null, common_2.RepairProduct.version);
            let actions = [unloadProcessesAction];
            for (let productGroup of productGroups) {
                let products = productGroup.products.filter(p => !p.isSampleLibrary);
                let sampleLibraries = productGroup.products.filter(p => p.isSampleLibrary);
                let shouldInstallSamples = sampleLibraries.length > 0;
                let createGroupAction = (phase) => instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.onlineInstall, types_1.eInstallEngineType.latest, ShellInstl.domainName, indexMetadata.InstlUrlAccessParameters, productGroup.majorVersion, "", phase);
                let groupProductsAction = createGroupAction(shouldInstallSamples ? instlActionFactory_1.eInstlActionPhase.installProducts : instlActionFactory_1.eInstlActionPhase.none);
                let groupSamplesAction = shouldInstallSamples ? createGroupAction(instlActionFactory_1.eInstlActionPhase.installSamples) : null;
                groupProductsAction.withProducts(ShellInstl.getUniqueGuidsFromProducts(products))
                    .createShortcuts(process.createShortcuts)
                    .setInstrumentsDataFolderIfNeeded(true, process.instrumentDataFolder)
                    .setExternalDataFolder();
                actions.push(groupProductsAction);
                if (!!groupSamplesAction) {
                    groupSamplesAction.withProducts(ShellInstl.getUniqueGuidsFromProducts(sampleLibraries))
                        .useLessDownloadProcesses()
                        .setInstrumentsDataFolderIfNeeded(true, process.instrumentDataFolder)
                        .setExternalDataFolder();
                    actions.push(groupSamplesAction);
                }
            }
            if (process.clearDawCache) {
                let clearDawCacheAction = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.clearDawCache, types_1.eInstallEngineType.latest, ShellInstl.domainName, null, common_2.RepairProduct.version);
                clearDawCacheAction.setExternalDataFolder();
                actions.push(clearDawCacheAction);
            }
            result = await this.runProcessWithVersionOrganizerAndPostScript(process, actions, result, 1);
        }
        catch (e) {
            result = ShellInstl.handledUncaughtErrorInProcess(process, e, started);
        }
        return result;
    }
    onlineInstall(installation) {
        return this.onlineSyncCopy(installation);
    }
    repair(repairProcess) {
        return this.onlineSyncCopy(repairProcess);
    }
    async runVersionOrganizer(versionOrganizerProcess) {
        let action = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.versionOrganizer, types_1.eInstallEngineType.latest, ShellInstl.domainName, null, common_2.CoexistFixerProduct.version);
        await ShellInstl.makeSurePathExistsAndWritable(osService_1.osService.extractDirectory(action.outputFileName));
        return this.runSimpleProcessAction(versionOrganizerProcess, action);
    }
    async runPermissionFixer(permissionFixer) {
        let action = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.permissionFixer, types_1.eInstallEngineType.latest, ShellInstl.domainName, null, common_2.RepairProduct.version);
        return this.runSimpleProcessAction(permissionFixer, action);
    }
    async runCompleteCleanup(completeCleanup) {
        let cleanupAction = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.completeCleanup, types_1.eInstallEngineType.latest, ShellInstl.domainName, null, common_2.RepairProduct.version);
        cleanupAction.setExternalDataFolder();
        return this.runSimpleProcessAction(completeCleanup, cleanupAction);
    }
    async runClearDawCache(clearDawCache) {
        let action = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.clearDawCache, types_1.eInstallEngineType.latest, ShellInstl.domainName, null, common_2.RepairProduct.version);
        action.setExternalDataFolder();
        return this.runSimpleProcessAction(clearDawCache, action);
    }
    async runBasicAction(testProc, dir) {
        let action = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.testInstl, types_1.eInstallEngineType.latest, '', null, 0, dir);
        return this.runSimpleProcessAction(testProc, action);
    }
    async unloadRunningProcesses(unloadRunningProcesses) {
        let action = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.unloadProcesses, types_1.eInstallEngineType.latest, ShellInstl.domainName, null, common_2.RepairProduct.version);
        return this.runSimpleProcessAction(unloadRunningProcesses, action);
    }
    async shutdownWls(shutdownWlsProcess) {
        let action = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.shutdownWls, types_1.eInstallEngineType.latest, ShellInstl.domainName, null, common_2.RepairProduct.version);
        return this.runSimpleProcessAction(shutdownWlsProcess, action);
    }
    async offlineInstall(process, installEngineType) {
        let result = ShellInstl.getDefaultResultFromProcess(process);
        let started = new Date();
        process.onProgress.notify({
            progress: common_4.INDECISIVE_PROGRESS,
            title: process.processMessage,
            description: translation_1.translation.PROGRESS__PREPARING_FOR_SYNC_MESSAGE,
            status: types_3.eProgressStatus.running,
            canBeCancelled: types_3.eProgressCanBeCancelled.yes
        });
        let productGroups = (0, common_6.getProductsGroupedByEngineAndMajorVersion)(process.products);
        try {
            let actions = [];
            for (let productGroup of productGroups) {
                let sourcePath = installEngineType === types_1.eInstallEngineType.latest ? osService_1.osService.concatPath(process.sourceDevice.path, common_5.INSTALLER_BINARIES_FOLDER) : process.sourceDevice.path;
                let action = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.offlineInstall, installEngineType, ShellInstl.domainName, null, productGroup.majorVersion, sourcePath);
                action.withProducts(ShellInstl.getUniqueGuidsFromProducts(productGroup.products))
                    .setInstrumentsDataFolderIfNeeded(productGroup.products.some(p => p.isSampleLibrary), process.instrumentDataFolder)
                    .createShortcuts(process.createShortcuts);
                actions.push(action);
                await this.updateIndexIfNecessary(productGroup.majorVersion, sourcePath);
            }
            result = await this.runProcessWithVersionOrganizerAndPostScript(process, actions, result);
        }
        catch (e) {
            result = ShellInstl.handledUncaughtErrorInProcess(process, e, started);
        }
        return result;
    }
    async createInstaller(createInstallerProcess) {
        let result = ShellInstl.getDefaultResultFromProcess(createInstallerProcess);
        let started = new Date();
        createInstallerProcess.onProgress.notify({
            progress: common_4.INDECISIVE_PROGRESS,
            title: createInstallerProcess.processMessage,
            description: translation_1.translation.PROGRESS__COLLECTING_PRODUCTS_INFORMATION_MESSAGE,
            status: types_3.eProgressStatus.pending,
            canBeCancelled: types_3.eProgressCanBeCancelled.yes
        });
        try {
            let productGroups = (0, common_6.getOnlineProductsGroupedMajorVersion)(createInstallerProcess.products);
            let indexMetadata = await ShellInstl.getIndexMetadata(createInstallerProcess.sessionData, productGroups.map(pg => pg.majorVersion));
            createInstallerProcess.onProgress.notify({
                progress: common_4.INDECISIVE_PROGRESS,
                title: createInstallerProcess.processMessage,
                description: translation_1.translation.PROGRESS__PREPARING_FOR_SYNC_MESSAGE,
                status: types_3.eProgressStatus.running,
                canBeCancelled: types_3.eProgressCanBeCancelled.yes
            });
            let targetFolder = osService_1.osService.concatPath(createInstallerProcess.targetFolder, common_5.INSTALLER_BINARIES_FOLDER);
            let syncActions = [];
            let copyActions = [];
            let installerRepo = Math.max(...centralSettings_1.centralSettings.onlineProducts.map(r => r.repositoryKey));
            let centralSyncInstallerActionCreated = false;
            let copyInstallerActionCreated = false;
            let processWeights = [];
            for (let productGroup of productGroups) {
                let products = productGroup.products.filter(p => !p.isSampleLibrary);
                let sampleLibraries = productGroup.products.filter(p => p.isSampleLibrary);
                let productGuids = ShellInstl.getUniqueGuidsFromProducts(products);
                let samplesGuids = ShellInstl.getUniqueGuidsFromProducts(sampleLibraries);
                let downloadSamples = sampleLibraries.length > 0;
                let createSyncAction = (phase) => instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.createInstallerSync, types_1.eInstallEngineType.latest, ShellInstl.domainName, indexMetadata.InstlUrlAccessParameters, productGroup.majorVersion, targetFolder, phase);
                let syncProductsAction = createSyncAction(downloadSamples ? instlActionFactory_1.eInstlActionPhase.installProducts : instlActionFactory_1.eInstlActionPhase.none);
                let syncSamplesAction = downloadSamples ? createSyncAction(instlActionFactory_1.eInstlActionPhase.installSamples) : null;
                if (createInstallerProcess.targetOS === types_6.eOSType.windows && productGuids.some(g => common_2.VENUE_GUIDS.includes(g))) {
                    productGuids.push(common_2.VENUE_PREREQUISITE_GUID);
                    let copyVenueFilesAction = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.createInstallerCopy, types_1.eInstallEngineType.latest, ShellInstl.domainName, indexMetadata.InstlUrlAccessParameters, productGroup.majorVersion, targetFolder);
                    let copyGuids = [common_2.VENUE_PREREQUISITE_GUID];
                    if (installerRepo === productGroup.majorVersion && centralSyncInstallerActionCreated) {
                        copyGuids.push(common_2.CENTRAL_INSTALLER_GUIDS.neutral);
                        copyInstallerActionCreated = true;
                    }
                    copyVenueFilesAction.forOS(createInstallerProcess.targetOS)
                        .setCentralInstallDir(osService_1.osService.extractDirectory(targetFolder))
                        .withProducts(copyGuids);
                    copyActions.push(copyVenueFilesAction);
                }
                syncProductsAction.forOS(createInstallerProcess.targetOS).forOSNames(createInstallerProcess.targetOS).withProducts(productGuids);
                syncActions.push(syncProductsAction);
                processWeights.push((syncSamplesAction ? ShellInstl.phaseWeights.get(instlActionFactory_1.eInstlActionPhase.installProducts) : 1));
                if (syncSamplesAction) {
                    syncSamplesAction.forOS(createInstallerProcess.targetOS).forOSNames(createInstallerProcess.targetOS).withProducts(samplesGuids).useLessDownloadProcesses();
                    syncActions.push(syncSamplesAction);
                    processWeights.push(ShellInstl.phaseWeights.get(instlActionFactory_1.eInstlActionPhase.installSamples));
                }
            }
            let action = new chainedInstlActions_1.ChainedInstlActions(...syncActions, ...copyActions);
            processWeights.push(...copyActions.map(() => common_6.eInstlActionWeights.instantaneous));
            result = await this.executeProductProcess(createInstallerProcess, action, ShellInstl.normalizeArrayOfWeights(processWeights), result, {
                progress: common_4.INDECISIVE_PROGRESS,
                title: createInstallerProcess.processMessage,
                description: translation_1.translation.PROGRESS__YOU_MAY_BE_REQUIRED_TO_ENTER_CREDENTIALS_TITLE,
                status: types_3.eProgressStatus.syncing,
                canBeCancelled: types_3.eProgressCanBeCancelled.yes
            }, {
                progress: 100,
                title: createInstallerProcess.successMessage,
                description: "",
                status: types_3.eProgressStatus.success
            }, "", async () => {
                const sourceUrl = centralRemoteConfiguration_1.centralRemoteConfiguration.centralAppDownloadUrl(createInstallerProcess.targetOS);
                const target = osService_1.osService.concatPath(createInstallerProcess.targetFolder, osService_1.osService.extractName(sourceUrl));
                if (!await connection_1.connection.download(sourceUrl, target)) {
                    throw `Could not download Central installer at ${sourceUrl}`;
                }
            });
        }
        catch (e) {
            result = ShellInstl.handledUncaughtErrorInProcess(createInstallerProcess, e, started);
        }
        return result;
    }
    getInstlLocations() {
        return [types_1.eInstallEngineType.latest, types_1.eInstallEngineType.legacyV9, types_1.eInstallEngineType.legacyV10].map(iv => {
            return {
                friendlyName: `${(0, utils_1.enumValueToString)(types_1.eInstallEngineType, iv)} Instl`, uri: (0, common_6.getInstlBinaryPath)(iv)
            };
        });
    }
    static async getIndexMetadata(sessionData, majorVersions) {
        let request = {
            TimeToken: sessionData.timeToken,
            UserGuid: sessionData.userGuid,
            ClientAppVersion: (0, common_1.versionToString)(appInformationService_1.appInformationService.version),
            repositoryVersions: majorVersions
        };
        let encapsulatedError = null;
        try {
            let response = await connection_1.connection.post(centralRemoteConfiguration_1.centralRemoteConfiguration.getIndexMetadataUri, request);
            if (response?.IsSuccess && response?.oResult) {
                InstlWrapper_1.instlWrapper.setLatestRepoRevs(new Map(response.oResult.Repositories.map(i => [i.RepositoryVersion, i.RepositoryRevision])));
                return response.oResult;
            }
            if (response && response.Exception) {
                let errorMessage;
                logger_1.logger.error("ShellInstl::getInstlComboCollectionForVersion server has responded with an error", (0, lodash_1.isEmpty)(response.Exception.Message) ? response.Exception.Type : response.Exception.Message[0]);
                if (response.Exception.Message && response.Exception.Message.length) {
                    errorMessage = response.Exception.Message[0];
                }
                else if (response.Exception.Type) {
                    errorMessage = response.Exception.Type;
                }
                if (!errorMessage) {
                    errorMessage = "The server has responded with an error";
                }
                encapsulatedError = types_4.CentralError.parse(errorMessage);
            }
        }
        catch (e) {
            let parsedError = types_4.CentralError.parse(e);
            logger_1.logger.error("ShellInstl::getInstlComboCollectionForVersion", parsedError);
            encapsulatedError = types_4.CentralError.clone(parsedError, {
                message: "The file server is not available",
                stack: `Access to the repositories was not granted`, object: parsedError
            });
        }
        throw encapsulatedError || "Error contacting file server";
    }
    async executeProcess(centralProcess, action, actionFactors, initialProgressDone, preparingProgress, doneProgress, postScriptFile, autoretry, postInstlCallback) {
        let result = initialProgressDone;
        let lastKnownStage = null;
        let instlActionPhase = null;
        let shellProcess = action.runAsAdmin ? new shellInstlProcess_1.ShellInstlAdminProcess(action) : new shellInstlProcess_1.ShellInstlProcess(action);
        let progressReporter = new shellInstlProcessProgressHandler_1.ShellInstlProcessProgressHandler(centralProcess, actionFactors, () => ShellInstl.countPhaseMarkers(shellProcess.outputBufferPath));
        let started = new Date();
        shellProcess.onDataReceived.subscribe(s => {
            progressReporter.handleProgress(s);
            lastKnownStage = progressReporter.getLastStageMatch();
            instlActionPhase = progressReporter.getInstlActionPhase();
        });
        try {
            centralProcess.onProgress.notify(preparingProgress);
            centralProcess.onCancelRequest.subscribe(cancelRequest => shellProcess.cancel(cancelRequest));
            await shellProcess.start();
            await progressReporter.flushProgressReports();
            if (postScriptFile && await osService_1.osService.exists(postScriptFile)) {
                logger_1.logger.info("ShellInstl::executeProcess post-script detected", postScriptFile);
                centralProcess.onProgress.notify({
                    ...preparingProgress, title: translation_1.translation.PROGRESS__POST_SCRIPT_TITLE,
                    description: translation_1.translation.PROGRESS__POST_SCRIPT_TITLE,
                    addendum: translation_1.translation.PROGRESS__THIS_MIGHT_TAKE_A_WHILE_ADDENDUM,
                    canBeCancelled: types_3.eProgressCanBeCancelled.no
                });
                try {
                    await elevatedProcess_1.elevatedProcess.start(`"${postScriptFile}"`);
                }
                catch (e) {
                    throw (0, common_6.tryParseErr)(e);
                }
            }
            if (postInstlCallback) {
                try {
                    await postInstlCallback();
                }
                catch (e) {
                    throw (0, common_6.tryParseErr)(e);
                }
            }
            centralProcess.onProgress.notify(doneProgress);
            result = { ...result, success: true, title: centralProcess.successMessage };
        }
        catch (e) {
            shellProcess.onDataReceived.unsubscribeAll();
            let digestedError = await this.digestError(e, centralProcess, lastKnownStage, instlActionPhase);
            if (digestedError.object?.lockingProcess && !autoretry) {
                await (0, utils_1.sleep)(windowsLockingProcessErrorParser_1.WAIT_FOR_LOCKING_PROCESS_RELEASE_MS);
                return await this.executeProcess(centralProcess, action, actionFactors, initialProgressDone, preparingProgress, doneProgress, postScriptFile, true);
            }
            logger_1.logger.error(`${this.constructor.name}::executeProcess failed`, centralProcess.constructor?.name, digestedError);
            if (ShellInstl.isJSON(digestedError.object)) {
                let beautifiedJSON = JSON.stringify(digestedError.object, null, 2);
                logger_1.logger.error(`${this.constructor.name}::executeProcess last error JSON`, beautifiedJSON);
            }
            result = { ...result, success: false, description: digestedError.message, error: digestedError, title: digestedError.object.title || result.title };
            await progressReporter.flushProgressReports();
            centralProcess.onProgress.notify({
                progress: common_4.INDECISIVE_PROGRESS,
                title: result.title,
                description: result.description,
                status: types_3.eProgressStatus.fail
            });
        }
        return { ...result, duration: (0, utils_1.getElapsedTime)(started) };
    }
    async executeProductProcess(productProcess, action, actionFactors, initialProgressDone, preparingProgress, doneProgress, postScriptFile, postInstlCallback) {
        let startTime = new Date();
        try {
            return await this.executeProcess(productProcess, action, actionFactors, initialProgressDone, preparingProgress, doneProgress, postScriptFile, false, postInstlCallback);
        }
        finally {
            let statistics = [
                "ShellInstl::logStatistics",
                `Source: ${(0, utils_1.enumValueToString)(types_5.eCentralProcessSource, productProcess.source)}`,
                `${action.command}: ${(0, utils_1.timeSpanToString)((0, utils_1.getElapsedTime)(startTime))}`,
                "Products:",
                ...productProcess.products.sort((a, b) => a.name.localeCompare(b.name))
                    .map(p => `\t${p.name} Major(${p.version.major}) Repo(${p.repositoryKey}) RepRev(${InstlWrapper_1.instlWrapper.getRepoRev(p.repositoryKey)})`)
            ].join(`${osService_1.osService.newLineSeparator}\t`);
            logger_1.logger.info(statistics);
        }
    }
    async runReportVersionAction(reportVersionAction) {
        try {
            await reportVersionAction.createInputFile();
            let stdout = await shellProcess_1.shellProcess.start(await reportVersionAction.getInstlCommand(""));
            logger_1.logger.verbose(`${this.constructor.name}::runReportVersionAction ${reportVersionAction.repositoryMajorVersion}:${osService_1.osService.newLineSeparator}${stdout}`);
            return ShellInstl.parseReportVersionResultFile(reportVersionAction.repositoryMajorVersion, reportVersionAction.outputFileName);
        }
        catch (e) {
            let parsedError = types_4.CentralError.parse(e);
            logger_1.logger.error("ShellInstl::runReportVersionAction failed to run for", reportVersionAction.repositoryMajorVersion, parsedError);
            return [];
        }
    }
    static handledUncaughtErrorInProcess(centralProcess, error, started) {
        let result;
        let parsedError = types_4.CentralError.parse(error);
        logger_1.logger.error("ShellInstl::handledUncaughtErrorInProcess the process", centralProcess.constructor?.name, "has failed", parsedError.message);
        result = {
            success: false,
            title: centralProcess.failedMessage,
            description: parsedError.message,
            error: parsedError,
            duration: (0, utils_1.getElapsedTime)(started)
        };
        centralProcess.onProgress.notify({
            progress: common_4.INDECISIVE_PROGRESS,
            title: result.title,
            description: result.description,
            status: types_3.eProgressStatus.fail
        });
        return result;
    }
    static async addPostScriptFileNameToActions(actions, mainActionIndex) {
        let result = "";
        if ((0, common_6.canExecuteActionAsAdmin)() || actions.length === 0) {
            return result;
        }
        try {
            let mainActionFileName = osService_1.osService.extractName(actions[mainActionIndex].inputFileName);
            let mainActionExt = osService_1.osService.extractExtension(mainActionFileName);
            let mainActionDir = osService_1.osService.extractDirectory(actions[mainActionIndex].inputFileName);
            let postScriptFileSuffix = `-post-script.${osService_1.osService.osType === types_6.eOSType.mac ? "sh" : "bat"}`;
            result = osService_1.osService.concatPath(mainActionDir, mainActionFileName.replace(mainActionExt, postScriptFileSuffix));
            if (await osService_1.osService.exists(result)) {
                osService_1.osService.deleteSync(result);
            }
            actions.forEach(action => action.setPostScriptFile(result));
            return result;
        }
        catch (e) {
            let parsedError = types_4.CentralError.parse(e);
            logger_1.logger.warn("ShellInstl::addPostScriptFileNameToActions could not set post script file name", parsedError.message);
            return "";
        }
    }
    static getDefaultResultFromProcess(process) {
        return {
            success: false,
            title: process.failedMessage,
            description: "",
            duration: 0
        };
    }
    async runSimpleProcessAction(process, action) {
        let result = ShellInstl.getDefaultResultFromProcess(process);
        let started = new Date();
        try {
            result = await this.executeProcess(process, action, [1], result, {
                progress: 10,
                title: process.processMessage,
                description: "",
                status: types_3.eProgressStatus.syncing,
                canBeCancelled: types_3.eProgressCanBeCancelled.no
            }, {
                progress: 100,
                title: process.successMessage,
                description: "",
                status: types_3.eProgressStatus.success
            }, "");
        }
        catch (e) {
            result = ShellInstl.handledUncaughtErrorInProcess(process, e, started);
        }
        return result;
    }
    async runProcessWithVersionOrganizerAndPostScript(process, actions, defaultResult, postScriptFileIndex) {
        let phaseWeights = this.getRelevantPhaseWeightMap(process);
        let getActionWeight = (action) => phaseWeights.get(action.phase || instlActionFactory_1.eInstlActionPhase.none) ||
            (action.preparatory ? common_6.eInstlActionWeights.instantaneous : common_6.eInstlActionWeights.long);
        let weights = actions.map(action => getActionWeight(action));
        if (process.runVersionOrganizer) {
            weights.push(common_6.eInstlActionWeights.instantaneous);
            await ShellInstl.addVersionOrganizerToActions(actions);
        }
        let postScriptFile = await ShellInstl.addPostScriptFileNameToActions(actions, postScriptFileIndex ?? 0);
        return await this.executeProductProcess(process, new chainedInstlActions_1.ChainedInstlActions(...actions), ShellInstl.normalizeArrayOfWeights(weights), defaultResult, {
            progress: common_4.INDECISIVE_PROGRESS,
            title: process.processMessage,
            description: translation_1.translation.PROGRESS__YOU_MAY_BE_REQUIRED_TO_ENTER_CREDENTIALS_TITLE,
            status: types_3.eProgressStatus.syncing,
            canBeCancelled: types_3.eProgressCanBeCancelled.yes
        }, {
            progress: 100,
            title: process.successMessage,
            description: "",
            status: types_3.eProgressStatus.success
        }, postScriptFile);
    }
    static async addVersionOrganizerToActions(actions) {
        let versionOrganizerAction = instlActionFactory_1.instlActionFactory.create(types_2.eInstlActionType.versionOrganizer, types_1.eInstallEngineType.latest, ShellInstl.domainName, null, common_2.CoexistFixerProduct.version);
        let versionOrganizerLogPath = osService_1.osService.extractDirectory(versionOrganizerAction.outputFileName);
        let runVersionOrganizer = await this.makeSurePathExistsAndWritable(versionOrganizerLogPath);
        if (runVersionOrganizer) {
            actions.push(versionOrganizerAction);
        }
        else {
            logger_1.logger.warn(`ShellInstl::addVersionOrganizerIfNeeded could not create the version organizer log folder "${versionOrganizerLogPath}", skipping version organizer`);
        }
    }
    static async makeSurePathExistsAndWritable(path) {
        let result = true;
        if (!await osService_1.osService.isPathWritable(path)) {
            if (!await osService_1.osService.exists(path)) {
                await osService_1.osService.makePath(path);
            }
            result = osService_1.osService.makeWritable(path);
        }
        return result;
    }
    static isJSON(object) {
        try {
            return (!!object && JSON.parse(JSON.stringify(object)));
        }
        catch (e) {
            return false;
        }
    }
    async digestError(error, centralProcess, lastKnownStage, instlActionPhase) {
        let result = types_4.CentralError.parse(error);
        let errorParserBehaviour = InstlErrorParserFactory({
            ...result, object: { centralProcess: centralProcess }
        });
        if (InstlWrapper_1.instlWrapper.customErrorParams.size > 0) {
            let object = (0, lodash_1.cloneDeep)(result.object);
            InstlWrapper_1.instlWrapper.customErrorParams.forEach((value, key) => object[key] = value);
            result = types_4.CentralError.clone(result, { object: object });
        }
        return await errorParserBehaviour.parse(result, lastKnownStage, instlActionPhase) || result;
    }
    static normalizeArrayOfWeights(weights) {
        let total = Math.max(1, weights.reduce((acc, v) => acc + v, 0));
        return weights.map(v => v / total);
    }
    static countPhaseMarkers(outputBufferPath) {
        try {
            let outputBuffer = osService_1.osService.readFileSync(outputBufferPath);
            return outputBuffer.split(common_6.END_OF_PHASE_ENTRY).length - 1;
        }
        catch (e) {
            logger_1.logger.warn("ShellInstl::countPhaseMarkers could not read output buffer", outputBufferPath, types_4.CentralError.parse(e).message);
            return 0;
        }
    }
    getRelevantPhaseWeightMap(process) {
        let productCollection = session_1.session.getProductCollection();
        let sampleLibraries = process.products
            .filter(p => p.isSampleLibrary)
            .flatMap(sl => productCollection.filter(p => p.serverVersion.versionID === sl.versionID && p.majorVersion === sl.repositoryKey));
        let relatedProducts = sampleLibraries
            .map(sl => productCollection.find(p => p.relatedProducts.some(rp => rp.relatedVersionID === sl.serverVersion.versionID))
            ?.relatedProducts.find(rp => sampleLibraries.some(slib => slib.serverVersion.versionID === rp.relatedVersionID)));
        if (sampleLibraries.every(sl => sl.isInstalled)) {
            return ShellInstl.phaseWeightsSamplesInstalled;
        }
        if (relatedProducts.map(rp => rp?.installInfo.size || 0).reduce((a, b) => a + b, 0) < ShellInstl.smallSamplesDiskSizeGb) {
            return ShellInstl.phaseWeightsSmallSamples;
        }
        return ShellInstl.phaseWeights;
    }
    async updateIndexIfNecessary(majorVersion, sourcePath) {
        let filePaths = types_2.INDEX_FILES_TO_BE_UPDATED_BY_MAJOR_VERSION.get(majorVersion);
        if (filePaths) {
            for (let filePath of filePaths) {
                filePath = osService_1.osService.concatPath(sourcePath, filePath);
                if (!osService_1.osService.existsSync(filePath)) {
                    continue;
                }
                let contents = await osService_1.osService.readFile(filePath);
                contents = contents.replace(/(ScriptCommand|RmFileOrDir|Exec)\((["'])/g, "$1(r$2");
                await osService_1.osService.writeFile(filePath.replace(".yaml", "-fixed.yaml"), contents);
            }
        }
    }
}
exports.ShellInstl = ShellInstl;
ShellInstl.phaseWeights = new Map([
    [instlActionFactory_1.eInstlActionPhase.installProducts, 2.5],
    [instlActionFactory_1.eInstlActionPhase.installSamples, 7.5]
]);
ShellInstl.phaseWeightsSmallSamples = new Map([
    [instlActionFactory_1.eInstlActionPhase.installProducts, 6.5],
    [instlActionFactory_1.eInstlActionPhase.installSamples, 3.5]
]);
ShellInstl.phaseWeightsSamplesInstalled = new Map([
    [instlActionFactory_1.eInstlActionPhase.installProducts, 8],
    [instlActionFactory_1.eInstlActionPhase.installSamples, 2]
]);
ShellInstl.smallSamplesDiskSizeGb = 1;
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("ShellInstl::reportVersions")
], ShellInstl.prototype, "reportVersions", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("ShellInstl::runPermissionFixer")
], ShellInstl.prototype, "runPermissionFixer", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("ShellInstl::completeCleanup")
], ShellInstl.prototype, "runCompleteCleanup", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("ShellInstl::clearDawCache")
], ShellInstl.prototype, "runClearDawCache", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("ShellInstl::unloadRunningProcesses")
], ShellInstl.prototype, "unloadRunningProcesses", null);
__decorate([
    (0, decorators_1.logElapsedTimeAsync)("ShellInstl::shutdownWls")
], ShellInstl.prototype, "shutdownWls", null);
function InstlErrorParserFactory(error) {
    const offlineProcesses = [types_5.eCentralProcessSource.createInstaller];
    let parsers = [new samplesDownloadErrorParser_1.SamplesDownloadErrorParser(),
        new userActionErrorParser_1.UserActionErrorParser(),
        ...(osService_1.osService.osType === types_6.eOSType.windows ? [new windowsLockingProcessErrorParser_1.WindowsLockingProcessErrorParser()] : []),
        ...(!offlineProcesses.includes(error.object?.centralProcess.source) ? [new showStoppersErrorParser_1.ShowStoppersErrorParser()] : []),
        ...(error.object?.centralProcess.source === types_5.eCentralProcessSource.installFromPath ? [new offlineInstallErrorParser_1.OfflineInstallErrorParser()] : []),
        new urlErrorParser_1.UrlErrorParser(),
        new downloadErrorParser_1.DownloadErrorParser(),
        new majorStageParser_1.MajorStageParser()];
    return new pipeErrorParser_1.PipeErrorParser(...parsers);
}
