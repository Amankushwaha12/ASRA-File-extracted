"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NodeYamlToString = void 0;
const js_yaml_1 = require("js-yaml");
const MAX_LINE_LENGTH = 8192;
class NodeYamlToString {
    yamlToString(object, YamlPropertySorter) {
        return (0, js_yaml_1.dump)(object, { noCompatMode: true, lineWidth: MAX_LINE_LENGTH, sortKeys: YamlPropertySorter });
    }
}
exports.NodeYamlToString = NodeYamlToString;
