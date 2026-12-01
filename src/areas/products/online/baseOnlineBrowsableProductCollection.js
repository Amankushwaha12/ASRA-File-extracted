"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BaseOnlineBrowsableProductCollection = void 0;
const browsableProductCollection_1 = require("../browsableProductCollection");
const types_1 = require("../../../products/types");
const devicesService_1 = require("../../../services/devices/devicesService");
const productGuidsStore_1 = require("../../../products/stores/productGuidsStore");
const common_1 = require("../common");
const common_2 = require("../../../products/common");
const fuzzySearch_1 = require("../../shared/fuzzySearch");
class BaseOnlineBrowsableProductCollection extends browsableProductCollection_1.BrowsableProductCollection {
    update(products) {
        let selectedProductsKeys = new Set();
        let selectedSampleLibraries = new Map();
        let selectedLicences = new Set();
        let connectedDevices = new Set(devicesService_1.devicesService.physicalDevices.map(d => d.id));
        let fakeBundleUpdates = this.getFakeBundleUpdates(products);
        let newContentKeys = this.getNewContentKeys(products, connectedDevices);
        if (this.internalProducts.length > 0) {
            for (let productWithMetadata of this.internalProducts) {
                if (productWithMetadata.metadata.selected) {
                    selectedProductsKeys.add(productWithMetadata.metadata.key);
                    if (productWithMetadata.metadata.selectedSampleTypes.size > 0) {
                        selectedSampleLibraries.set(productWithMetadata.metadata.key, new Set(productWithMetadata.metadata.selectedSampleTypes));
                    }
                }
                for (let license of productWithMetadata.metadata.licensesMetadata) {
                    if (license.selected) {
                        selectedLicences.add(license.id);
                    }
                }
            }
        }
        this.internalProducts.splice(0);
        for (let product of products) {
            if (!this.shouldAddProductToInternalProducts(product)) {
                continue;
            }
            let installedGuids = productGuidsStore_1.productGuidsStore.getInstalledGuids(product.repositoryKey);
            let metadata = this.getProductMetaData(product, selectedProductsKeys, selectedLicences, selectedSampleLibraries, connectedDevices, installedGuids, fakeBundleUpdates, newContentKeys);
            let searchTags = fuzzySearch_1.FuzzySearch.normalizeForSimilarity(metadata.tags);
            let searchMetadata = {
                tags: searchTags.toLowerCase(),
                tagWords: fuzzySearch_1.FuzzySearch.splitIntoWords(searchTags),
                name: fuzzySearch_1.FuzzySearch.normalizeForSimilarity(metadata.name.toLowerCase()),
                nameWords: fuzzySearch_1.FuzzySearch.splitIntoWords(metadata.name, true),
                score: 1
            };
            this.internalProducts.push({
                product,
                metadata,
                searchMetadata
            });
        }
        this.setActivationStatusByBundles();
        this.updateProductMetadata();
    }
    getNewContentKeys(products, connectedDevices) {
        return new Set();
    }
    getInfraUpdateIDs(products) {
        return new Set(products
            .filter(p => p.availability === types_1.eAvailability.internal && (0, common_1.doesProductHasBinaryUpdate)(p) && p.getGuids().length === 1)
            .map(p => `${p.getGuids()[0]}:${p.repositoryKey}`));
    }
    getFakeBundleUpdates(products) {
        let infraUpdateIDs = this.getInfraUpdateIDs(products);
        let results = [];
        for (let updateID of infraUpdateIDs) {
            let bundles = products
                .filter(product => {
                let guids = product.getGuids();
                return guids.length > 1 && guids.some(g => updateID === `${g}:${product.repositoryKey}`);
            });
            bundles = bundles.filter(a => {
                const aGuids = a.getGuids();
                return !bundles.some(b => {
                    const bGuids = b.getGuids();
                    return bGuids.length < aGuids.length && bGuids.every(g => a.hasGuid(g));
                });
            });
            results.push(...bundles);
        }
        return new Set(results.map(p => p.serverVersion.versionID));
    }
    hasUpdates() {
        return this.internalProducts.some(p => p.metadata.hasBinaryUpdate || p.metadata.hasNewContent);
    }
    selectAllWithUpdates() {
        let selectedProducts = this.getSelected();
        for (let product of this.internalProducts) {
            if ((product.metadata.hasBinaryUpdate || product.metadata.hasNewContent) && !product.metadata.selected) {
                if (product.metadata.isSGDriver && this.isOtherDriverSelected(product)) {
                    continue;
                }
                let handleSampleDefaults = product.metadata.hasSamples && !product.metadata.areSamplesInstalled;
                this.toggleProductSelection(product, false, handleSampleDefaults, selectedProducts);
            }
        }
        this.updateCoveredRelatedProducts();
    }
    unselectAllWithUpdates() {
        for (let product of this.internalProducts) {
            if ((product.metadata.hasBinaryUpdate || product.metadata.hasNewContent) && product.metadata.selected) {
                this.toggleProductSelection(product, false, false, []);
            }
        }
        this.updateCoveredRelatedProducts();
    }
    hasSelectedUpdates() {
        return this.internalProducts.some(p => (p.metadata.hasBinaryUpdate || p.metadata.hasNewContent) && p.metadata.selected);
    }
    hasUnselectedUpdates(byFilterOnly = false) {
        return this.internalProducts.some(p => (p.metadata.hasBinaryUpdate || p.metadata.hasNewContent) && p.metadata.availability !== types_1.eAvailability.internal
            && !p.metadata.selected && (!byFilterOnly || p.metadata.filterHit));
    }
    getVersionsToUpdate() {
        let result = new Set(this.internalProducts.filter(p => p.metadata.hasBinaryUpdate && p.metadata.selected)
            .map(p => p.metadata.repositoryKey));
        return [...result.values()];
    }
    selectProducts(installDigestedProducts) {
        this.unselectAll();
        let productsToInstall = new Set(installDigestedProducts.products.map(p => p.serverVersion.versionID).filter(x => !!x));
        let licensesToActivate = new Set(installDigestedProducts.licenses.map(l => l.licenseInfo.id));
        for (let p of this.internalProducts) {
            if (productsToInstall.has(p.metadata.serverVersionID)) {
                this.toggleProductSelection(p, false, true, []);
                productsToInstall.delete(p.metadata.serverVersionID);
                this.toggleSamplesIfNecessary(p, installDigestedProducts.selectedSamples);
                if (p.metadata.licensesMetadata.some(l => licensesToActivate.has(l.id))) {
                    p.metadata.licensesMetadata.filter(l => licensesToActivate.has(l.id))
                        .forEach(l => this.toggleLicenseSelection(p, l));
                }
            }
        }
        this.updateCoveredRelatedProducts();
    }
    filterUpdatesInProductSelection() {
        let showInfrastructure = !this.hasUnselectedUpdates();
        this.internalProducts.forEach(p => {
            if (p.metadata.availability === types_1.eAvailability.internal && p.metadata.hasBinaryUpdate && p.metadata.selected !== showInfrastructure) {
                p.metadata.selected = showInfrastructure;
            }
        });
    }
    getProductsByCodes(productCodes) {
        let productKeys = productCodes
            .map(code => (0, common_1.getProductInfoFromUrlCode)(code))
            .filter(key => !!key);
        return this.internalProducts
            .filter((productWithMetadata, i, allProducts) => productKeys.some((key) => {
            let p = productWithMetadata.product;
            let idMatches = (key.id === p.keys.productID);
            let majorVersionMatches;
            if (key?.majorVersion) {
                majorVersionMatches = (key.majorVersion === p.majorVersion);
            }
            else {
                majorVersionMatches = !allProducts.some(pr => pr.product.name === p.name && pr.product.majorVersion > p.majorVersion);
            }
            return idMatches && majorVersionMatches;
        }));
    }
    toggleSamplesIfNecessary(product, selectedSamples) {
        if (product.metadata.hasSamples) {
            this.setRelatedProductSelection(product, (0, common_2.legacyOptionsToSelectedTypes)(product.product.relatedProducts, selectedSamples), true);
        }
    }
    setActivationStatusByBundles() {
        let activatedLicenseVersionIDs = new Set();
        for (let p of this.internalProducts.filter(p => p.metadata.isBundle && p.metadata.existOnThisMachine)) {
            let expectedCompareVersion = p.product.majorVersion;
            for (let license of p.product.licenses.filter(l => l.licensedVersion.major >= expectedCompareVersion)) {
                license.existOnDisk && activatedLicenseVersionIDs.add(license.versionID);
            }
        }
    }
    getLicensesToActivate() {
        let result = [];
        let selected = this.getSelected();
        for (let selectedProductMetadata of selected) {
            for (let licenseMetadata of selectedProductMetadata.metadata.licensesMetadata) {
                if (!licenseMetadata.selected) {
                    continue;
                }
                let licenseInfo = selectedProductMetadata.product.licenses.find(l => l.id === licenseMetadata.id);
                licenseInfo && result.push({ licenseInfo: licenseInfo, product: selectedProductMetadata.product });
            }
        }
        return result;
    }
    getLicensesToDeactivate() {
        let result = [];
        let selected = this.getSelected();
        for (let selectedProductMetadata of selected) {
            for (let licenseMetadata of selectedProductMetadata.metadata.licensesMetadata) {
                if (!licenseMetadata.activatedOnThisMachine) {
                    continue;
                }
                let licenseInfo = selectedProductMetadata.product.licenses.find(l => l.id === licenseMetadata.id);
                licenseInfo && result.push({ licenseInfo: licenseInfo, product: selectedProductMetadata.product });
            }
        }
        return result;
    }
}
exports.BaseOnlineBrowsableProductCollection = BaseOnlineBrowsableProductCollection;
