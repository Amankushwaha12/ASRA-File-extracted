"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileAssociation = void 0;
const logger_1 = require("../log/logger");
const FILE_ASSOCIATION_PERSISTENCE = "FILE_ASSOCIATION_PERSISTENCE";
class FileAssociation {
    init(behaviour, persistenceBehaviour) {
        this.behaviour = behaviour;
        this.persistenceBehaviour = persistenceBehaviour;
    }
    get onOpenFileRequest() {
        return this.behaviour.onOpenFileRequest;
    }
    stop() {
        this.behaviour.stop();
    }
    peek() {
        return this.behaviour.peek();
    }
    persist() {
        logger_1.logger.verbose(`${this.constructor.name}::persist`, this.peek());
        this.persistenceBehaviour?.saveSync(FILE_ASSOCIATION_PERSISTENCE, this.peek());
    }
    async persistAsync() {
        logger_1.logger.verbose(`${this.constructor.name}::persistAsync`, this.peek());
        if (!this.persistenceBehaviour) {
            logger_1.logger.warn(`${this.constructor.name}::persistAsync missing persistence behaviour`);
            return false;
        }
        return await this.persistenceBehaviour.save(FILE_ASSOCIATION_PERSISTENCE, this.peek());
    }
    loadIfPersisted() {
        this.persistenceBehaviour?.load(FILE_ASSOCIATION_PERSISTENCE).then((saved) => {
            logger_1.logger.verbose(`${this.constructor.name}::loadIfPersisted`, saved);
            if (saved) {
                this.onOpenFileRequest.notify(saved);
                this.persistenceBehaviour?.saveSync(FILE_ASSOCIATION_PERSISTENCE, null);
            }
        });
    }
}
exports.fileAssociation = new FileAssociation();
