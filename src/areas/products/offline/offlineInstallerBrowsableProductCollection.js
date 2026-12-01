"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OfflineInstallerBrowsableProductCollection = void 0;
const common_1 = require("../../../services/version/common");
const product_1 = require("../../../products/product");
const types_1 = require("../../../services/os/types");
const browsableProductCollection_1 = require("../browsableProductCollection");
const devicesService_1 = require("../../../services/devices/devicesService");
const types_2 = require("../../../products/types");
const fuzzySearch_1 = require("../../shared/fuzzySearch");
class OfflineInstallerBrowsableProductCollection extends browsableProductCollection_1.BrowsableProductCollection {
    constructor(offlineInstaller, osType) {
        super(false);
        this.update(offlineInstaller, osType);
    }
    update(offlineInstaller, osType) {
        let selectedProductKeys = new Set();
        let selectedRelatedProducts = new Map();
        let selectedLicences = new Set();
        let connectedDevices = new Set(devicesService_1.devicesService.physicalDevices.map(d => d.id));
        let installedGuids = new Set();
        if (this.internalProducts.length > 0) {
            for (let productWithMetadata of this.internalProducts) {
                if (productWithMetadata.metadata.selected) {
                    selectedProductKeys.add(productWithMetadata.metadata.key);
                    if (productWithMetadata.metadata.selectedSampleTypes.size > 0 && productWithMetadata.product.relatedProducts.length > 0) {
                        selectedRelatedProducts.set(productWithMetadata.metadata.key, new Set(productWithMetadata.metadata.selectedSampleTypes));
                    }
                }
            }
        }
        this.internalProducts.splice(0);
        let products = osType === types_1.eOSType.mac ? offlineInstaller.macProducts : offlineInstaller.winProducts;
        let emptyUpdateSet = new Set();
        for (let offlineInstallerProduct of products) {
            let p = new product_1.Product(offlineInstallerProduct.name, offlineInstallerProduct.version);
            let productVersion = (0, common_1.extractVersionFromString)(offlineInstallerProduct.version.toString());
            p.keys.productID = offlineInstallerProduct.productID;
            p.keys.typeLessProductID = offlineInstallerProduct.typeLessProductID;
            p.imageFileName = offlineInstallerProduct.imageFileName;
            p.serverVersion.versionID = offlineInstallerProduct.versionID;
            p.serverVersion.binaryVersion = productVersion;
            p.serverVersion.licenseVersion = productVersion;
            p.relatedProducts.push(...offlineInstallerProduct.relatedProducts);
            p.repositoryKey = offlineInstallerProduct.repositoryKey || offlineInstallerProduct.version;
            p.installationSources.push(offlineInstaller.device);
            p.availability = types_2.eAvailability.external;
            p.isApplication = offlineInstallerProduct.isApplication;
            p.isSGApplication = offlineInstallerProduct.isSGApplication;
            p.isSGDriver = offlineInstallerProduct.isSGDriver;
            p.sbsTierType = offlineInstallerProduct.sbsTierType;
            p.isRosettaRequired = offlineInstallerProduct.isRosettaRequired;
            p.isVmRequired = offlineInstallerProduct.isVmRequired;
            p.isAioRequired = offlineInstallerProduct.isAioRequired;
            p.isAioAllowed = offlineInstallerProduct.isAioAllowed;
            p.isVenueAllowed = offlineInstallerProduct.isVenueAllowed;
            p.addGuids(offlineInstallerProduct.guids);
            let metadata = this.getProductMetaData(p, selectedProductKeys, selectedLicences, selectedRelatedProducts, connectedDevices, installedGuids, emptyUpdateSet, new Set(), true);
            let searchTags = fuzzySearch_1.FuzzySearch.normalizeForSimilarity(metadata.tags);
            let searchMetadata = {
                tags: searchTags.toLowerCase(),
                tagWords: fuzzySearch_1.FuzzySearch.splitIntoWords(searchTags),
                name: fuzzySearch_1.FuzzySearch.normalizeForSimilarity(metadata.name.toLowerCase()),
                nameWords: fuzzySearch_1.FuzzySearch.splitIntoWords(metadata.name, true),
                score: 1
            };
            this.internalProducts.push({
                product: p,
                metadata,
                searchMetadata
            });
        }
        this.updateProductMetadata();
    }
}
exports.OfflineInstallerBrowsableProductCollection = OfflineInstallerBrowsableProductCollection;
