"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Yaml = void 0;
const osService_1 = require("../os/osService");
const START_DOCUMENT_PREFIX = "---";
const YAML_DOCUMENT_TYPE = "!define";
class Yaml {
    constructor() {
        this.data = {};
    }
    static init(behaviour) {
        Yaml.sToStringBehaviour = behaviour;
    }
    set(key, value) {
        this.data[key] = value;
        return this;
    }
    setIf(condition, key, value) {
        return condition ? this.set(key, value) : this;
    }
    get(key) {
        return this.data[key];
    }
    toString() {
        return JSON.stringify(this.data);
    }
    toYamlString(sortKeys) {
        return START_DOCUMENT_PREFIX + osService_1.osService.newLineSeparator +
            YAML_DOCUMENT_TYPE + osService_1.osService.newLineSeparator +
            Yaml.sToStringBehaviour.yamlToString(this.data, sortKeys);
    }
}
exports.Yaml = Yaml;
