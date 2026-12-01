"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wavesData = void 0;
const centralRemoteConfiguration_1 = require("../remote/centralRemoteConfiguration");
const utils_1 = require("../../utils");
const types_1 = require("../../../areas/shared/types");
const centralSettings_1 = require("../central/centralSettings");
class WavesData {
    constructor() {
        this.sampleLibrariesSuffix = "Waves Sample Libraries";
        this.techSupportPhone = "1-865-909-9200 ext.1";
        this.wavesImagesCDN = "https://media.wavescdn.com/images/central";
        this.manualUri = "https://assets.wavescdn.com/pdf/central/waves-central.pdf";
        this.contactSupportPath = "contact-support";
        this.contactUsPath = "contact-us";
        this.createAccountPath = "create-account";
        this.downloadCentralPath = "downloads/central";
        this.forgotPasswordPath = "forgot-password";
        this.loginHelpPath = "support/how-to-solve-waves-central-login-issues-and-errors";
        this.permissionHelpPath = "support/how-to-solve-central-has-encountered-a-permissions-issue-errors-in-waves-central";
        this.installationErrorsPath = "support/error-during-product-installation-using-waves-central";
        this.uninstallErrorsPath = "support/failure-to-uninstall-in-waves-central";
        this.legacyOfflineInstallerPath = "downloads#older";
        this.legacyHowToPath = "support/how-to-install-waves-legacy-versions";
        this.myAccountPath = "account";
        this.registerSerialPath = "account/register";
        this.supportPath = "support";
        this.systemRequirementPath = "support/tech-specs/system-requirements";
        this.supportWupPath = "support/waves-update-plan";
        this.supportV17FaqPath = "support/waves-v17-frequently-asked-questions";
        this.supportCreativeAccessFAQPath = "support/waves-creative-access-frequently-asked-questions";
        this.turnOffRandomHardwareAddressPath = "support/how-to-turn-off-random-hardware-address-on-win";
        this.downloadTeamViewerPath = "remote";
        this.latestOfflineInstallerWindowsPath = "dlrdr?id=central-offline-latest-win";
        this.latestOfflineInstallerMacPath = "dlrdr?id=central-offline-latest-mac";
        this.howToInstallPath = "support/how-to-install-waves-v";
        this.offlineInstallerInstructionsPath = "cn/support/install-activate";
        this.unsupportedOSPath = "support/tech-specs/system-requirements#plugins|version-9-92";
        this.unsupportedOSCompatibleVersionsPath = "support/how-to-run-waves-plugins-on-older-operating-systems";
        this.eulaPath = "legal/eula";
        this.privacyPolicyPath = "legal/privacy-policy";
        this.dataTrackingPath = "legal/usage-data-tracking";
        this.supportedDawsPath = "support/tech-specs/supported-hosts";
        this.supportCentralErrorAndTroubleShootingPath = "support/waves-central-errors-and-troubleshooting";
        this.supportDisconnectDevicePath = "support/computer-appears-as-disconnected-device-in-waves-central";
        this.supportMoveLicensesPath = "support/move-licenses";
        this.supportActivatePath = "support/activate";
        this.supportRescanPath = "support/tag/plugins-missing-in-daw";
        this.releaseNotesPath = "downloads/release-notes";
        this.subscriptionPagePath = "subscriptions";
        this.accountSubscriptionPath = "account/products";
        this.wavesSampleDirDownloadPath = "downloads/sample-libraries";
        this.illugenPath = "illugen";
        this.illugenBuyMorePath = "illugen/pricing";
        this.illugenSubscribeNowPath = "illugen/pricing";
        this.studioVerseAboutPath = "studioverse/about";
        this.studioVerseKnowledgeBasePath = "studioverse/knowledge-base";
        this.wavesOnlineMasteringPath = "online-mastering";
        this.wavesOnlineMasteringBuyMorePath = "online-mastering/pricing";
        this.getProductLatestVersionPath = "account/get-latest-version";
        this.getWavesUpdatePlanPath = "account/get-waves-update-plan";
        this.utmContentMyProducts = "my-products";
        this.utmContentLicenses = "licenses";
        this.supportLV1KnowledgeBasePath = "support/emotion-lv1-knowledge-base";
        this.supportLV1FixLicensePath = "support/how-to-fix-license-missing-error-on-emotion-lv1-classic-console ";
        this.supportLV1ConnectPath = "support/how-to-connect-your-lv1-classic-console-to-the-internet";
        this.supportLV1SolveLoginPath = "support/how-to-solve-login-failed-error-with-date-and-time";
        this.supportLV1ConfigClockingPath = "support/how-to-configure-clocking-on-emotion-lv1-classic-console";
        this.supportLV1ImportSessionsPath = "support/how-to-import-sessions-on-an-emotion-lv1-classic-console";
        this.supportLV1DirectRecordingPath = "support/how-to-set-up-direct-recording-on-an-emotion-lv1-classic-console";
        this.supportLV1IODriverSharingPath = "support/how-to-set-up-io-and-driver-sharing-in-emotion-lv1-classic-console";
        this.supportLV1MediaPlayerPath = "support/how-to-use-emotion-lv1-classic-media-player-to-play-music";
        this.supportLV1MyRemoteSetupPath = "support/how-to-set-up-myremote-with-emotion-lv1-classic-console";
        this.supportLV1AdjustBrightnessPath = "support/how-to-adjust-display-brightness-on-emotion-lv1-classic-console";
        this.supportLV1RevertDefaultPath = "support/how-to-revert-emotion-lv1-classic-console-to-factory-default-state";
        this.supportLV1ImportPresetsPath = "support/how-to-export-and-import-user-presets-on-an-emotion-lv1-classic-console";
        this.addToCartPath = "cart?productid=%s";
        this.subscribePath = "subscriptions?skus=%s";
        this.updateToLatestPath = "support/update-to-latest-version";
        this.lv1Promotion = "emotion-lv1-v17-news";
        this.changePaymentMethodPath = "account/change-payment-method?orderId=%s";
        this.latestProductPromoVersion = 17;
        this.autoUpdateFailureCampaign = "auto-update-failure-text";
        this.downloadCentralCampaign = "download-popup-button";
        this.installWLECampaign = "install-wle-campaign";
        this.installErrorCampaign = "install-error-text";
        this.installErrorInternetConnectionCampaign = "install-error-text-internet-connection";
        this.installErrorOpenDAWsCampaign = "install-error-text-quit-audio-applications";
        this.installErrorPleaseRestartCampaign = "install-error-text-please-restart";
        this.installErrorUserPermissionsCampaign = "install-error-text-user-permissions";
        this.installErrorSamplesFailedCampaign = "install-error-text-samples-failed";
        this.installErrorInstallerOutdatedCampaign = "install-error-text-installer-outdated";
        this.uninstallErrorCampaign = "install-error-text-uninstall";
        this.installProductsUnsupportedVersionCampaign = "install-products-unsupported-version-text";
        this.installProductsLegacyCampaign = "install-products-legacy-version-text";
        this.installProductsDownloadSamplesCampaign = "install-products-sample-libraries-text";
        this.installProductsDownloadSamplesNoticeCampaign = "install-products-notice-sample-libraries-this-link-text";
        this.installProductsDownloadSamplesCreativeAccessCampaign = "subscription-sample-libraries-text";
        this.loginWindowCampaign = "login-window-text";
        this.loginHelpCampaign = "login-window-help-text";
        this.createAccountCampaign = "create-account-text";
        this.menuAccountCampaign = "menu-account-text";
        this.processErrorCampaign = "process-error-text";
        this.settingsUsageDataTrackingCampaign = "learn-more-text";
        this.supportSystemRequirementsCampaign = "support-system-requirements-text";
        this.supportContactTextCampaign = "support-contact-text";
        this.supportLegacySystemCampaign = "support-legacy-system-text";
        this.supportRegisterCampaign = "support-register-text";
        this.supportTextCampaign = "support-text";
        this.supportCreativeAccessFAQCampaign = "support-waves-creative-access-faq-text";
        this.supportDownloadTeamViewerCampaign = "support-download-team-viewer-text";
        this.supportWupCampaign = "support-waves-update-plan-text";
        this.supportV17FaqCampaign = "support-v15-frequently-asked-questions-text";
        this.supportEulaCampaign = "support-eula-text";
        this.supportPrivacyPolicyCampaign = "support-privacy-policy-text";
        this.supportUsageDataTrackingCampaign = "support-usage-data-tracking-text";
        this.supportRandomMacAddressInstall = "install-products-random-mac-address-text";
        this.supportRandomMacAddressActivate = "licenses-random-mac-address-text";
        this.supportRecoverMoveLicensesCampaign = "licenses-recover-move-licenses-text";
        this.supportRecoverDisconnectedDeviceCampaign = "licenses-recover-main-device-disconnected-text";
        this.supportRecoverContactSupportCampaign = "licenses-recover-contact-support-text";
        this.supportSupportedHostCampaign = "support-supported-hosts-text";
        this.supportReleaseNotesCampaign = "support-release-notes-text";
        this.supportCentralErrorAndTroubleShootingCampaign = "support-central-error-text";
        this.supportDisconnectDeviceCampaign = "support-disconnected-device-text";
        this.supportInstallationFailedCampaign = "support-how-to-solve-installation-failed-text";
        this.supportMoveLicensesCampaign = "support-move-licenses-text";
        this.supportRescanCampaign = "support-rescan-text";
        this.supportDownloadSamplesCampaign = "support-download-samples-libraries-text";
        this.unsupportedOSCampaign = "incompatible-os-offline-text";
        this.unsupportedOSCampaignCompatibleVersionCampaign = "incompatible-os-get-compatible-version-button";
        this.unsupportedOSCampaignSubscriptionSetupCampaign = "wca-setup-get-compatible-version-button";
        this.splashErrorCampaign = "splash-screen-permissions-error";
        this.splashEulaCampaign = "splash-screen-eula";
        this.splashPrivacyPolicyCampaign = "splash-screen-privacy-policy";
        this.contactSupportTextCampaign = "contact-support-text";
        this.viewStorePageCampaign = "add-to-cart";
        this.howToInstallCampaign = "learn-more";
        this.systemRequirementsTextCampaign = "system-requirements-text";
        this.supportedDawsTextCampaign = "supported-daws-text";
        this.subscriptionSubscribeCTACampaign = "subscription-subscribe-text";
        this.subscriptionAddSubscriptionCTACampaign = "subscription-add-subscription-cta-text";
        this.subscriptionAddSubscriptionCampaign = "subscription-add-subscription-text";
        this.subscriptionSubscribeNowCampaign = "subscription-subscribe-now-text";
        this.subscriptionManageCampaign = "subscription-manage-my-subscription-text";
        this.subscriptionUpgradeCampaign = "subscription-upgrade-to-waves-ultimate-text";
        this.subscriptionReleaseNotesCampaign = "subscription-release-notes-text";
        this.subscriptionLegacyCampaign = "subscription-legacy-versions-text";
        this.subscriptionRandomMacAddressLearnMoreCampaign = "subscription-learn-more-text";
        this.externalInstallationActivateCampaign = "installation-failed-install-and-activate-text";
        this.externalInstallationFailedContactUsCampaign = "installation-failed-contact-us-text";
        this.subscriptionSetupFullAccessCampaign = "subscription-get-full-access-text";
        this.subscriptionHowToMoveLicensesCampaign = "subscription-how-to-move-licenses-text";
        this.subscriptionSetupContactUsCampaign = "subscription-contact-us-text";
        this.subscriptionDownloadSamples = "subscription-download-the-samples-text";
        this.licenseRecoveryContactSupportCampaign = "licenses-contact-support-text";
        this.licenseRecoveryLearnHowToFindCampaign = "licenses-learn-how-to-find-text";
        this.userConsentUsageDataTrackingCampaign = "user-consent-here-text";
        this.userConsentPrivacyPolicyCampaign = "user-consent-privacy-policy-text";
        this.licensesNoConnectedDevicesCampaign = "licenses-connected-devices-contact-waves-tech-support-text";
        this.illugenSubscribeNowCampaign = "illugen-subscribe-now-text";
        this.illugenLearnMoreCampaign = "illugen-learn-more-text";
        this.illugenBuyMoreCampaign = "illugen-buy-more-text";
        this.illugenTryOnWebsiteCampaign = "illugen-try-on-website-text";
        this.studioVerseStartFreeCampaign = "studio-verse-waves-creative-access-text";
        this.studioVerseSupportedDawsTextCampaign = "studio-verse-supported-daws-text";
        this.studioVerseSystemRequirementsTextCampaign = "studio-verse-system-requirements-text";
        this.studioVerseLearnMoreCampaign = "studio-verse-learn-more-text";
        this.studioVerseKnowledgeBaseCampaign = "studio-verse-here-text";
        this.offlineInstallerSupportedDawsTextCampaign = "offline-installer-supported-daws-text";
        this.offlineInstallerSystemRequirementsTextCampaign = "offline-installer-system-requirements-text";
        this.offlineInstallerPrecompiledLegacyTextCampaign = "offline-installer-precompiled-legacy-text";
        this.wavesOnlineMasteringCampaign = "waves-online-mastering-text";
        this.wavesOnlineMasteringBuyMoreCampaign = "waves-online-mastering-buy-more-text";
        this.wavesOnlineMasteringLearnMoreCampaign = "OLM-learn-more";
        this.wavesOnlineMasteringAddTracksCampaign = "OLM-add-tracks";
        this.getWavesUpdatePlanCampaign = "wup";
        this.supportLV1KnowledgeBaseCampaign = "support-lv1-knowledge-base-text";
        this.supportLV1FixLicenseCampaign = "support-lv1-fix-license-text";
        this.supportLV1ConnectCampaign = "support-lv1-connect-text";
        this.supportLV1SolveLoginCampaign = "support-lv1-solve-login-text";
        this.supportLV1ConfigClockingCampaign = "support-lv1-config-clocking-text";
        this.supportLV1ImportSessionsCampaign = "support-lv1-import-sessions-text";
        this.supportLV1DirectRecordingCampaign = "support-lv1-direct-recording-text";
        this.supportLV1IODriverSharingCampaign = "support-lv1-io-driver-sharing-text";
        this.supportLV1MediaPlayerCampaign = "support-lv1-media-player-text";
        this.supportLV1AdjustBrightnessCampaign = "support-lv1-adjust-brightness-text";
        this.supportLV1MyRemoteSetupCampaign = "support-lv1-myremote-setup-text";
        this.supportLV1RevertDefaultCampaign = "support-lv1-revert-default-text";
        this.supportLV1ImportPresetsCampaign = "support-lv1-import-presets-text";
        this.whatsNewBannerCampaign = "whats-new-banner";
        this.whatsNewProductPageCampaign = "whats-new-product-page";
        this.whatsNewAddToCartCampaign = "whats-new-add-to-cart";
        this.whatsNewSubscribeCampaign = "whats-new-subscribe";
        this.whatsNewReleaseNotesCampaign = "whats-new-release-notes-text";
        this.changePaymentMethodCampaign = "subscription-change-payment-method-text";
        this.notificationListCampaign = "notification-list-text";
        this.loginFailedPopupContent = "login-failed-popup";
        (0, utils_1.globalize)(this);
    }
    get productsPromoVersion() {
        return this.latestProductPromoVersion;
    }
    get latestProductsPromotionPath() {
        return `v${this.latestProductPromoVersion.toString()}`;
    }
    get latestFeaturesCampaign() {
        return `v${this.latestProductPromoVersion.toString()}-features-text`;
    }
    getContentText(content) {
        switch (content) {
            case types_1.eUtmContent.myProducts:
                return this.utmContentMyProducts;
            case types_1.eUtmContent.licenses:
                return this.utmContentLicenses;
            default:
                return "";
        }
    }
    get installWleLearnMore() {
        return WavesData.addServerAndCampaign(this.installationErrorsPath, this.installWLECampaign);
    }
    get autoUpdateDownloadCentral() {
        return WavesData.addServerAndCampaign(this.downloadCentralPath, this.autoUpdateFailureCampaign);
    }
    get installProductsSystemRequirements() {
        return WavesData.addServerAndCampaign(this.systemRequirementPath, this.installProductsUnsupportedVersionCampaign);
    }
    get installProductsLegacyInstaller() {
        return WavesData.addServerAndCampaign(this.legacyHowToPath, this.installProductsLegacyCampaign);
    }
    get menuMyAccount() {
        return WavesData.addServerAndCampaign(this.myAccountPath, this.menuAccountCampaign);
    }
    get supportFormCreativeAccessFAQ() {
        return WavesData.addServerAndCampaign(this.supportCreativeAccessFAQPath, this.supportCreativeAccessFAQCampaign);
    }
    get supportFormWup() {
        return WavesData.addServerAndCampaign(this.supportWupPath, this.supportWupCampaign);
    }
    get supportV17Faq() {
        return WavesData.addServerAndCampaign(this.supportV17FaqPath, this.supportV17FaqCampaign);
    }
    get supportFormSupportLink() {
        return WavesData.addServerAndCampaign(this.supportPath, this.supportTextCampaign);
    }
    get supportFormContactSupport() {
        return WavesData.addServerAndCampaign(this.contactSupportPath, this.supportContactTextCampaign);
    }
    get supportFormLegacyInstaller() {
        return WavesData.addServerAndCampaign(this.legacyOfflineInstallerPath, this.supportLegacySystemCampaign);
    }
    get supportFormRegister() {
        return WavesData.addServerAndCampaign(this.registerSerialPath, this.supportRegisterCampaign);
    }
    get supportFormSystemRequirements() {
        return WavesData.addServerAndCampaign(this.systemRequirementPath, this.supportSystemRequirementsCampaign);
    }
    get supportFormSupportedHosts() {
        return WavesData.addServerAndCampaign(this.supportedDawsPath, this.supportSupportedHostCampaign);
    }
    get supportReleaseNotes() {
        return WavesData.addServerAndCampaign(this.releaseNotesPath, this.supportReleaseNotesCampaign);
    }
    get supportInstallationFailed() {
        return WavesData.addServerAndCampaign(this.installationErrorsPath, this.supportInstallationFailedCampaign);
    }
    get supportEula() {
        return WavesData.addServerAndCampaign(this.eulaPath, this.supportEulaCampaign);
    }
    get supportPrivacyPolicy() {
        return WavesData.addServerAndCampaign(this.privacyPolicyPath, this.supportPrivacyPolicyCampaign);
    }
    get supportUsageDataTracking() {
        return WavesData.addServerAndCampaign(this.dataTrackingPath, this.supportUsageDataTrackingCampaign);
    }
    get unsupportedOS() {
        return WavesData.addServerAndCampaign(this.unsupportedOSPath, this.unsupportedOSCampaign);
    }
    get unsupportedOSCompatibleVersion() {
        return WavesData.addServerAndCampaign(this.unsupportedOSCompatibleVersionsPath, this.unsupportedOSCampaignCompatibleVersionCampaign);
    }
    get unsupportedOSWCACompatibleVersion() {
        return WavesData.addServerAndCampaign(this.unsupportedOSCompatibleVersionsPath, this.unsupportedOSCampaignSubscriptionSetupCampaign);
    }
    get downloadTeamViewer() {
        return WavesData.addServerAndCampaign(this.downloadTeamViewerPath, this.supportDownloadTeamViewerCampaign);
    }
    get supportCentralErrorAndTroubleshooting() {
        return WavesData.addServerAndCampaign(this.supportCentralErrorAndTroubleShootingPath, this.supportCentralErrorAndTroubleShootingCampaign);
    }
    get supportDisconnectedDeviceIssues() {
        return WavesData.addServerAndCampaign(this.supportDisconnectDevicePath, this.supportDisconnectDeviceCampaign);
    }
    get supportMoveLicenses() {
        return WavesData.addServerAndCampaign(this.supportMoveLicensesPath, this.supportMoveLicensesCampaign);
    }
    get supportRescan() {
        return WavesData.addServerAndCampaign(this.supportRescanPath, this.supportRescanCampaign);
    }
    get supportLV1KnowledgeBase() {
        return WavesData.addServerAndCampaign(this.supportLV1KnowledgeBasePath, this.supportLV1KnowledgeBaseCampaign);
    }
    get supportLV1FixLicense() {
        return WavesData.addServerAndCampaign(this.supportLV1FixLicensePath, this.supportLV1FixLicenseCampaign);
    }
    get supportLV1Connect() {
        return WavesData.addServerAndCampaign(this.supportLV1ConnectPath, this.supportLV1ConnectCampaign);
    }
    get supportLV1SolveLogin() {
        return WavesData.addServerAndCampaign(this.supportLV1SolveLoginPath, this.supportLV1SolveLoginCampaign);
    }
    get supportLV1ConfigClocking() {
        return WavesData.addServerAndCampaign(this.supportLV1ConfigClockingPath, this.supportLV1ConfigClockingCampaign);
    }
    get supportLV1ImportSessions() {
        return WavesData.addServerAndCampaign(this.supportLV1ImportSessionsPath, this.supportLV1ImportSessionsCampaign);
    }
    get supportLV1DirectRecording() {
        return WavesData.addServerAndCampaign(this.supportLV1DirectRecordingPath, this.supportLV1DirectRecordingCampaign);
    }
    get supportLV1IODriverSharing() {
        return WavesData.addServerAndCampaign(this.supportLV1IODriverSharingPath, this.supportLV1IODriverSharingCampaign);
    }
    get supportLV1MediaPlayer() {
        return WavesData.addServerAndCampaign(this.supportLV1MediaPlayerPath, this.supportLV1MediaPlayerCampaign);
    }
    get supportLV1AdjustBrightness() {
        return WavesData.addServerAndCampaign(this.supportLV1AdjustBrightnessPath, this.supportLV1AdjustBrightnessCampaign);
    }
    get supportLV1MyRemoteSetup() {
        return WavesData.addServerAndCampaign(this.supportLV1MyRemoteSetupPath, this.supportLV1MyRemoteSetupCampaign);
    }
    get supportLV1RevertDefault() {
        return WavesData.addServerAndCampaign(this.supportLV1RevertDefaultPath, this.supportLV1RevertDefaultCampaign);
    }
    get supportLV1ImportPresets() {
        return WavesData.addServerAndCampaign(this.supportLV1ImportPresetsPath, this.supportLV1ImportPresetsCampaign);
    }
    get splashScreenErrorContactSupport() {
        return WavesData.addServerAndCampaign(this.contactSupportPath, this.splashErrorCampaign);
    }
    get splashScreenPermissionHelpLink() {
        return WavesData.addServerAndCampaign(this.permissionHelpPath, this.splashErrorCampaign);
    }
    get splashScreenEula() {
        return WavesData.addServerAndCampaign(this.eulaPath, this.splashEulaCampaign);
    }
    get splashScreenPrivacyPolicy() {
        return WavesData.addServerAndCampaign(this.privacyPolicyPath, this.splashPrivacyPolicyCampaign);
    }
    get loginForgotPassword() {
        return WavesData.addServerAndCampaign(this.forgotPasswordPath, this.loginWindowCampaign);
    }
    get createAccountLink() {
        return WavesData.addServerAndCampaign(this.createAccountPath, this.createAccountCampaign);
    }
    get loginContactSupport() {
        return WavesData.addServerAndCampaign(this.contactSupportPath, this.contactSupportTextCampaign, this.loginFailedPopupContent);
    }
    get loginHelpLink() {
        return WavesData.addServerAndCampaign(this.loginHelpPath, this.loginHelpCampaign);
    }
    get installErrorTroubleshooting() {
        return WavesData.addServerAndCampaign(this.installationErrorsPath, this.installErrorCampaign);
    }
    get installErrorTroubleshootingInternetConnection() {
        return WavesData.addServerAndCampaign(this.installationErrorsPath, this.installErrorInternetConnectionCampaign);
    }
    get installErrorTroubleshootingOpenDAWs() {
        return WavesData.addServerAndCampaign(this.installationErrorsPath, this.installErrorOpenDAWsCampaign);
    }
    get installErrorTroubleshootingPleaseRestart() {
        return WavesData.addServerAndCampaign(this.installationErrorsPath, this.installErrorPleaseRestartCampaign);
    }
    get installErrorTroubleshootingUserPermissions() {
        return WavesData.addServerAndCampaign(this.installationErrorsPath, this.installErrorUserPermissionsCampaign);
    }
    get installErrorSamplesFailed() {
        return WavesData.addServerAndCampaign(this.wavesSampleDirDownloadPath, this.installErrorSamplesFailedCampaign);
    }
    get installErrorInstallerOutdated() {
        return WavesData.addServerAndCampaign(this.legacyOfflineInstallerPath, this.installErrorInstallerOutdatedCampaign);
    }
    get processErrorContactSupport() {
        return WavesData.addServerAndCampaign(this.contactSupportPath, this.processErrorCampaign);
    }
    get downloadCentral() {
        return WavesData.addServerAndCampaign(this.downloadCentralPath, this.downloadCentralCampaign);
    }
    get uninstallErrorTroubleshooting() {
        return WavesData.addServerAndCampaign(this.uninstallErrorsPath, this.uninstallErrorCampaign);
    }
    get latestOfflineInstallerWindows() {
        return `${centralRemoteConfiguration_1.centralRemoteConfiguration.webBaseUri}/${this.latestOfflineInstallerWindowsPath}`;
    }
    get latestOfflineInstallerMac() {
        return `${centralRemoteConfiguration_1.centralRemoteConfiguration.webBaseUri}/${this.latestOfflineInstallerMacPath}`;
    }
    get latestOfflineInstallerInstructions() {
        return `${centralRemoteConfiguration_1.centralRemoteConfiguration.webBaseUri}/${this.offlineInstallerInstructionsPath}`;
    }
    howToInstall(repository) {
        let repoString = repository <= 9 ? "9-92" : `${repository}`;
        return WavesData.addServerAndCampaign(`${this.howToInstallPath}${repoString}`, this.howToInstallCampaign);
    }
    get latestFeatures() {
        return WavesData.addServerAndCampaign(this.latestProductsPromotionPath, this.latestFeaturesCampaign);
    }
    get updateToLatestVersion() {
        return WavesData.addServerAndCampaign(this.updateToLatestPath, this.latestFeaturesCampaign);
    }
    get Lv1WhatsNew() {
        return WavesData.addServerAndCampaign(this.lv1Promotion, this.latestFeaturesCampaign);
    }
    get supportForRandomMacAddressInstallProducts() {
        return WavesData.addServerAndCampaign(this.turnOffRandomHardwareAddressPath, this.supportRandomMacAddressInstall);
    }
    get supportForRandomMacAddressActivateLicenses() {
        return WavesData.addServerAndCampaign(this.turnOffRandomHardwareAddressPath, this.supportRandomMacAddressActivate);
    }
    get supportRecoverMoveLicenses() {
        return WavesData.addServerAndCampaign(this.supportMoveLicensesPath, this.supportRecoverMoveLicensesCampaign);
    }
    get supportRecoverDisconnectedDevice() {
        return WavesData.addServerAndCampaign(this.supportDisconnectDevicePath, this.supportRecoverDisconnectedDeviceCampaign);
    }
    get supportRecoveryContactSupport() {
        return WavesData.addServerAndCampaign(this.contactUsPath, this.supportRecoverContactSupportCampaign);
    }
    get supportedDaws() {
        return WavesData.addServerAndCampaign(this.supportedDawsPath, this.supportedDawsTextCampaign);
    }
    get systemRequirements() {
        return WavesData.addServerAndCampaign(this.systemRequirementPath, this.systemRequirementsTextCampaign);
    }
    get subscriptionSubscribeCTA() {
        return WavesData.addServerAndCampaign(this.subscriptionPagePath, this.subscriptionSubscribeCTACampaign);
    }
    get subscriptionAddSubscriptionCTA() {
        return WavesData.addServerAndCampaign(this.subscriptionPagePath, this.subscriptionAddSubscriptionCTACampaign);
    }
    get subscriptionSubscribeNow() {
        return WavesData.addServerAndCampaign(this.subscriptionPagePath, this.subscriptionSubscribeNowCampaign);
    }
    get subscriptionAddSubscription() {
        return WavesData.addServerAndCampaign(this.subscriptionPagePath, this.subscriptionAddSubscriptionCampaign);
    }
    get subscriptionManage() {
        return WavesData.addServerAndCampaign(this.accountSubscriptionPath, this.subscriptionManageCampaign);
    }
    get subscriptionUpgrade() {
        return WavesData.addServerAndCampaign(this.accountSubscriptionPath, this.subscriptionUpgradeCampaign);
    }
    get subscriptionReleaseNotes() {
        return WavesData.addServerAndCampaign(this.releaseNotesPath, this.subscriptionReleaseNotesCampaign);
    }
    get subscriptionLegacyInstaller() {
        return WavesData.addServerAndCampaign(this.legacyHowToPath, this.subscriptionLegacyCampaign);
    }
    get subscriptionHowToMoveLicenses() {
        return WavesData.addServerAndCampaign(this.supportMoveLicensesPath, this.subscriptionHowToMoveLicensesCampaign);
    }
    get subscriptionRandomMacAddress() {
        return WavesData.addServerAndCampaign(this.turnOffRandomHardwareAddressPath, this.subscriptionRandomMacAddressLearnMoreCampaign);
    }
    get subscriptionSetupContactUs() {
        return WavesData.addServerAndCampaign(this.contactUsPath, this.subscriptionSetupContactUsCampaign);
    }
    get downloadSamplesSubscription() {
        return WavesData.addServerAndCampaign(this.wavesSampleDirDownloadPath, this.subscriptionDownloadSamples);
    }
    get supportDownloadSamples() {
        return WavesData.addServerAndCampaign(this.wavesSampleDirDownloadPath, this.supportDownloadSamplesCampaign);
    }
    get downloadSamplesInstallProducts() {
        return WavesData.addServerAndCampaign(this.wavesSampleDirDownloadPath, this.installProductsDownloadSamplesCampaign);
    }
    get downloadSamplesInstallProductsNotice() {
        return WavesData.addServerAndCampaign(this.wavesSampleDirDownloadPath, this.installProductsDownloadSamplesNoticeCampaign);
    }
    get downloadSamplesCreativeAccess() {
        return WavesData.addServerAndCampaign(this.wavesSampleDirDownloadPath, this.installProductsDownloadSamplesCreativeAccessCampaign);
    }
    changePaymentMethod(orderId) {
        return WavesData.addServerAndCampaign((0, utils_1.stringFormat)(this.changePaymentMethodPath, orderId.toString()), this.changePaymentMethodCampaign);
    }
    get illugenSubscribeNow() {
        return WavesData.addServerAndCampaign(this.illugenSubscribeNowPath, this.illugenSubscribeNowCampaign);
    }
    get illugenTryOnWebsite() {
        return WavesData.addServerAndCampaign(this.illugenPath, this.illugenTryOnWebsiteCampaign);
    }
    get illugenLearnMore() {
        return WavesData.addServerAndCampaign(this.illugenPath, this.illugenLearnMoreCampaign);
    }
    get illugenBuyMore() {
        return WavesData.addServerAndCampaign(this.illugenBuyMorePath, this.illugenBuyMoreCampaign);
    }
    get studioVerseStartFree() {
        return WavesData.addServerAndCampaign(this.subscriptionPagePath, this.studioVerseStartFreeCampaign);
    }
    get studioVerseSupportedDaws() {
        return WavesData.addServerAndCampaign(this.supportedDawsPath, this.studioVerseSupportedDawsTextCampaign);
    }
    get studioVerseSystemRequirements() {
        return WavesData.addServerAndCampaign(this.systemRequirementPath, this.studioVerseSystemRequirementsTextCampaign);
    }
    get studioVerseLearnMore() {
        return WavesData.addServerAndCampaign(this.studioVerseAboutPath, this.studioVerseLearnMoreCampaign);
    }
    get studioVerseKnowledgeBase() {
        return WavesData.addServerAndCampaign(this.studioVerseKnowledgeBasePath, this.studioVerseKnowledgeBaseCampaign);
    }
    get offlineInstallerSupportedDaws() {
        return WavesData.addServerAndCampaign(this.supportedDawsPath, this.offlineInstallerSupportedDawsTextCampaign);
    }
    get offlineInstallerSystemRequirements() {
        return WavesData.addServerAndCampaign(this.systemRequirementPath, this.offlineInstallerSystemRequirementsTextCampaign);
    }
    get offlineInstallerPrecompiledLegacy() {
        return WavesData.addServerAndCampaign(`${this.legacyOfflineInstallerPath}`, this.offlineInstallerPrecompiledLegacyTextCampaign);
    }
    get settingsUsageDataTracking() {
        return WavesData.addServerAndCampaign(this.dataTrackingPath, this.settingsUsageDataTrackingCampaign);
    }
    get userConsentUsageDataTracking() {
        return WavesData.addServerAndCampaign(this.dataTrackingPath, this.userConsentUsageDataTrackingCampaign);
    }
    get userConsentPrivacyPolicy() {
        return WavesData.addServerAndCampaign(this.privacyPolicyPath, this.userConsentPrivacyPolicyCampaign);
    }
    get licensesNoConnectedDevicesContactSupport() {
        return WavesData.addServerAndCampaign(this.contactSupportPath, this.licensesNoConnectedDevicesCampaign);
    }
    updateLinksToLatestMajorVersion(latestProductVersion) {
        if (latestProductVersion <= this.latestProductPromoVersion) {
            return;
        }
        this.latestProductPromoVersion = latestProductVersion;
    }
    get subscriptionSetupFullAccessLink() {
        return WavesData.addServerAndCampaign(this.subscriptionPagePath, this.subscriptionSetupFullAccessCampaign);
    }
    get externalInstallationFailedInstallAndActivate() {
        return WavesData.addServerAndCampaign(this.supportActivatePath, this.externalInstallationActivateCampaign);
    }
    get externalInstallationFailedContactUs() {
        return WavesData.addServerAndCampaign(this.contactUsPath, this.externalInstallationFailedContactUsCampaign);
    }
    getProductStorePage(product, term) {
        return encodeURI(WavesData.addServerAndCampaign(product.storePage.replace(/^\//, ""), this.viewStorePageCampaign, product.name, term));
    }
    get licenseRecoveryContactUs() {
        return WavesData.addServerAndCampaign(this.contactUsPath, this.licenseRecoveryContactSupportCampaign);
    }
    get licenseRecoveryLearnHowToFind() {
        return WavesData.addServerAndCampaign(this.supportDisconnectDevicePath, this.licenseRecoveryLearnHowToFindCampaign);
    }
    get wavesOnlineMastering() {
        return WavesData.addServerAndCampaign(this.wavesOnlineMasteringPath, this.wavesOnlineMasteringCampaign);
    }
    get wavesOnlineMasteringBuyMore() {
        return WavesData.addServerAndCampaign(this.wavesOnlineMasteringBuyMorePath, this.wavesOnlineMasteringBuyMoreCampaign);
    }
    get wavesOnlineMasteringLearnMore() {
        return WavesData.addServerAndCampaign(this.wavesOnlineMasteringPath, this.wavesOnlineMasteringLearnMoreCampaign);
    }
    get wavesOnlineMasteringAddTracks() {
        return WavesData.addServerAndCampaign(this.wavesOnlineMasteringPath, this.wavesOnlineMasteringAddTracksCampaign);
    }
    calendarNoticeManageSubscriptions(productName) {
        return WavesData.addCalendarReferralAndProductCampaign(this.accountSubscriptionPath, productName);
    }
    calendarNoticeSubscribe(productName) {
        return WavesData.addCalendarReferralAndProductCampaign(this.accountSubscriptionPath, productName);
    }
    static addCalendarReferralAndProductCampaign(uri, productName) {
        return `${centralRemoteConfiguration_1.centralRemoteConfiguration.webBaseUri}/${uri}?utm_source=calendar-reminder&utm_medium=referral&utm_campaign=${encodeURIComponent(productName)}`;
    }
    getProductLatestVersion(clientProductID, content) {
        return WavesData.addServerAndCampaign(`${this.getProductLatestVersionPath}#id-${clientProductID}`, this.getWavesUpdatePlanCampaign, this.getContentText(content));
    }
    getWavesUpdatePlan(content) {
        return WavesData.addServerAndCampaign(this.getWavesUpdatePlanPath, this.getWavesUpdatePlanCampaign, this.getContentText(content));
    }
    getWhatsNewBannerLink(documentUrlPath) {
        return WavesData.addServerAndCampaign(documentUrlPath.replace(/^\//g, ""), this.whatsNewBannerCampaign);
    }
    getWhatsNewProductPage(documentUrlPath) {
        return WavesData.addServerAndCampaign(documentUrlPath.replace(/^\//g, ""), this.whatsNewProductPageCampaign);
    }
    getWhatsNewAddToCart(skuId) {
        return WavesData.addServerAndCampaign((0, utils_1.stringFormat)(this.addToCartPath, skuId.toString()), this.whatsNewAddToCartCampaign);
    }
    getWhatsNewSubscribe(skuId) {
        return WavesData.addServerAndCampaign((0, utils_1.stringFormat)(this.subscribePath, skuId.toString()), this.whatsNewSubscribeCampaign);
    }
    get whatsNewReleaseNotes() {
        return WavesData.addServerAndCampaign(`${this.releaseNotesPath}#v${centralSettings_1.centralSettings.maxReleasedVersion}`, this.whatsNewReleaseNotesCampaign);
    }
    guidedTourContentLink(uri, tourName) {
        const baseUriRegex = /^https?:\/\/www\.waves\.com\//i;
        if (baseUriRegex.test(uri)) {
            return WavesData.addServerAndCampaign(uri.replace(baseUriRegex, ""), `${tourName}-tour`);
        }
        else {
            return uri;
        }
    }
    notificationLink(uri) {
        return WavesData.addServerAndCampaign(uri.replace(/^\//g, ""), this.notificationListCampaign);
    }
    static addServerAndCampaign(uri, campaign, content, term) {
        let fragmentStartIndex = uri.indexOf("#");
        let fragmentIdentifier = "";
        let sep = '?';
        content = content?.trim() ? `&utm_content=${content}` : "";
        term = term?.trim() ? `&utm_term=${term}` : "";
        if (fragmentStartIndex >= 0) {
            fragmentIdentifier = uri.substring(fragmentStartIndex);
            uri = uri.substring(0, fragmentStartIndex);
        }
        if (uri.indexOf('?') > -1) {
            sep = '&';
        }
        if (uri.indexOf("utm_source") >= 0) {
            return `${uri}&utm_content=${campaign}${content}${term}${fragmentIdentifier}`;
        }
        else {
            return `${centralRemoteConfiguration_1.centralRemoteConfiguration.webBaseUri}/${uri}${sep}utm_source=Waves-Central&utm_medium=referral&utm_campaign=${campaign}${content}${term}${fragmentIdentifier}`;
        }
    }
    addServerAndCampaign(uri, campaign, content, term) {
        return WavesData.addServerAndCampaign(uri, campaign, content, term);
    }
}
exports.wavesData = new WavesData();
