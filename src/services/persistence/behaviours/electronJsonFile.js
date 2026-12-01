"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ElectronJsonFile = void 0;
const logger_1 = require("../../log/logger");
const promiseFactory_1 = require("../../async/promiseFactory");
const jsonfile_1 = require("jsonfile");
const osService_1 = require("../../os/osService");
const types_1 = require("../../types");
class ElectronJsonFile {
    constructor(fullFilePath) {
        logger_1.logger.info(`${this.constructor.name}:: file [${fullFilePath}]`);
        this.fullFilePath = fullFilePath;
    }
    getFileContentSync() {
        let fileContent = {};
        if (osService_1.osService.existsSync(this.fullFilePath)) {
            fileContent = (0, jsonfile_1.readFileSync)(this.fullFilePath);
        }
        return fileContent;
    }
    loadSync(key) {
        let result = undefined;
        try {
            let fileContent = this.getFileContentSync();
            if (fileContent.hasOwnProperty(key)) {
                result = fileContent[key];
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::loadSync error reading file`, this.fullFilePath, types_1.CentralError.parse(e).message);
        }
        return result;
    }
    load(key) {
        try {
            return ElectronJsonFile.promisifiedReadFile(this.fullFilePath).then(fileContent => fileContent[key]).catch(e => {
                console.error(e);
                throw e;
            });
        }
        catch (e) {
            console.error(e);
            throw e;
        }
    }
    saveSync(key, data) {
        try {
            let fileContent = {};
            try {
                if (!osService_1.osService.existsSync(this.fullFilePath) && !osService_1.osService.makePathSync(osService_1.osService.extractDirectory(this.fullFilePath))) {
                    logger_1.logger.error(`${this.constructor.name}::saveSync could not create path for settings file`);
                    return;
                }
                fileContent = this.getFileContentSync();
            }
            catch (e) {
                logger_1.logger.error(`${this.constructor.name}::saveSync could not read file`, types_1.CentralError.parse(e).message);
            }
            fileContent[key] = data;
            this.writeFile(fileContent);
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::save failed to write`, types_1.CentralError.parse(e).message);
        }
    }
    async save(key, data) {
        this.saveSync(key, data);
        return true;
    }
    reset() {
        try {
            let emptyFileContent = {};
            if (osService_1.osService.existsSync(this.fullFilePath)) {
                this.writeFile(emptyFileContent);
            }
        }
        catch (e) {
            logger_1.logger.error(`${this.constructor.name}::reset failed`, types_1.CentralError.parse(e).message);
        }
    }
    writeFile(fileContent) {
        (0, jsonfile_1.writeFileSync)(this.fullFilePath, fileContent, { spaces: 2 });
    }
}
exports.ElectronJsonFile = ElectronJsonFile;
ElectronJsonFile.promisifiedReadFile = (0, promiseFactory_1.promisify)(jsonfile_1.readFile);
