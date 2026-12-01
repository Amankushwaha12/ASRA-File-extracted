"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.INSTL_PROGRESS_DETAIL_PATTERN_MAP = exports.INSTL_PROCESS_SOURCES_FOR_PROGRESS_DETAIL = exports.INSTL_PROGRESS_PATTERN_MAP = void 0;
const translation_1 = require("../../../../translation/translation");
const wavesData_1 = require("../../../../configuration/waves/wavesData");
const types_1 = require("../../../../centralProcesses/types");
exports.INSTL_PROGRESS_PATTERN_MAP = [
    {
        majorStepPattern: /prepare/i,
        descriptionPattern: /^\s*Start: |welcome to instl/i,
        get title() {
            return translation_1.translation.PROGRESS__PREPARING_TITLE;
        },
        get assistanceErrorMessage() {
            return "";
        },
        get customisedUri() {
            return "";
        }
    },
    {
        majorStepPattern: /^\s*(sync)\s*$/i,
        descriptionPattern: /Downloading with/i,
        get title() {
            return translation_1.translation.PROGRESS__DOWNLOADING_TITLE;
        },
        get title2ndPhase() {
            return translation_1.translation.PROGRESS__DOWNLOADING_SAMPLES_TITLE;
        },
        get assistanceErrorMessage() {
            return translation_1.translation.INSTALLATION__INSTL_ERROR__SYNC__ASSISTANCE_MESSAGE;
        },
        get customisedUri() {
            return wavesData_1.wavesData.installErrorTroubleshootingInternetConnection;
        }
    },
    {
        majorStepPattern: /^\s*(copy|post)\s*$/i,
        descriptionPattern: /Start(ing)? copy|Downloading \d+ files done/i,
        get title() {
            return translation_1.translation.PROGRESS__COPYING_TITLE;
        },
        get title2ndPhase() {
            return translation_1.translation.PROGRESS__COPYING_SAMPLES_TITLE;
        },
        get assistanceErrorMessage() {
            return translation_1.translation.INSTALLATION__INSTL_ERROR__COPY__ASSISTANCE_MESSAGE;
        },
        get customisedUri() {
            return "";
        }
    },
    {
        majorStepPattern: /remove/i,
        descriptionPattern: /Start(ing)? remove|calculate uninstall items/i,
        get title() {
            return translation_1.translation.PROGRESS__UNINSTALLING_TITLE;
        },
        get assistanceErrorMessage() {
            return translation_1.translation.INSTALLATION__INSTL_ERROR__REMOVE__ASSISTANCE_MESSAGE;
        },
        get customisedUri() {
            return "";
        }
    },
    {
        majorStepPattern: /prefix/i,
        descriptionPattern: /Prefix/i,
        get title() {
            return translation_1.translation.PROGRESS__PERMISSION_FIXER__EXECUTION_TITLE;
        },
        get assistanceErrorMessage() {
            return "";
        },
        get customisedUri() {
            return "";
        }
    },
    {
        majorStepPattern: /clean/i,
        descriptionPattern: /^\s*Clean/i,
        get title() {
            return translation_1.translation.PROGRESS__COMPLETE_CLEANUP__EXECUTION_TITLE;
        },
        get assistanceErrorMessage() {
            return "";
        },
        get customisedUri() {
            return "";
        }
    },
    {
        majorStepPattern: /clearDawCache/i,
        descriptionPattern: /Clear.*AAXPlugin cache|Touch VST3|run AU Reg Utility in all versions/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_CLEAR_DAW_CACHE;
        },
        get assistanceErrorMessage() {
            return "";
        },
        get customisedUri() {
            return "";
        }
    }
];
exports.INSTL_PROCESS_SOURCES_FOR_PROGRESS_DETAIL = [
    types_1.eCentralProcessSource.installFromOnline,
    types_1.eCentralProcessSource.installAndActivate,
    types_1.eCentralProcessSource.createInstaller,
    types_1.eCentralProcessSource.installFromPath,
    types_1.eCentralProcessSource.subscription,
    types_1.eCentralProcessSource.illugen,
    types_1.eCentralProcessSource.studioVerse,
    types_1.eCentralProcessSource.customUrlInstallRequest,
    types_1.eCentralProcessSource.completeCleanup,
    types_1.eCentralProcessSource.repair
];
exports.INSTL_PROGRESS_DETAIL_PATTERN_MAP = [
    {
        descriptionPattern: /reading/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_READING;
        }
    },
    {
        descriptionPattern: /mark_required_files_for_active_items (\d+)/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_CALCULATING;
        },
        oneBasedFigure: true
    },
    {
        descriptionPattern: /(\d+) files required for installation/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_REQUIRED_FILES;
        }
    },
    {
        descriptionPattern: /mark for download (.*?)(?:\.bundle.?)?$/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_PREPARING_FILE_LIST;
        },
        basename: true
    },
    {
        descriptionPattern: /check checksum of existing required files/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_BEGIN_CHECKSUM_EXISTING;
        },
        oneBasedFigure: true
    },
    {
        descriptionPattern: /mark_need_download (\d+)/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_CHECKSUM_EXISTING;
        }
    },
    {
        descriptionPattern: /check checksum for (.*?)(?:\.bundle.?)?$/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_CHECKSUM_NEW;
        },
        basename: true
    },
    {
        descriptionPattern: /stopping (.*)/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_STOPPING;
        }
    },
    {
        descriptionPattern: /create sync folder (.*?)(?:\.bundle.?)?$/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_CREATE_SYNC_FOLDER;
        },
        basename: true
    },
    {
        descriptionPattern: /get_files_that_should_be_removed_from_sync_folder (\d+)/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_PREPARING_INSTALLATION;
        },
        oneBasedFigure: true
    },
    {
        descriptionPattern: /create copy instructions of (.*?)(?:\.bundle.?)? to/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_PREPARING_TO_COPY_FILE;
        },
        basename: true
    },
    {
        descriptionPattern: /create copy instructions done/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_PREPARING_TO_COPY_DONE;
        }
    },
    {
        descriptionPattern: /create directory (.*?)(?:\.bundle.?)?$/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_CREATE_DIRECTORY;
        },
        basename: true
    },
    {
        descriptionPattern: /adjust ownership and permissions (.*?)(?:\.bundle.?)?$/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_ADJUST_OWNERSHIP_AND_PERMISSIONS;
        },
        basename: true
    },
    {
        descriptionPattern: /copy source (.*?)(?:\.bundle.?)?$/i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_COPY;
        },
        basename: true
    },
    {
        descriptionPattern: /copy (.*?)(?:\.bundle.?)? to /i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_COPY;
        },
        basename: true
    },
    {
        descriptionPattern: /; copy (.*?)(?: v[0-9.]+| [0-9.]+)?$/,
        get title() {
            return "";
        },
        productName: true
    },
    {
        descriptionPattern: /(?:expand|unwtar) (.*?)(?:\.bundle.?)? to /i,
        get title() {
            return translation_1.translation.PROGRESS__DETAILS_EXPAND;
        },
        basename: true
    },
    {
        descriptionPattern: /Clean (.*?)(?:\.\.\.)?$/i,
        get title() {
            return "%s";
        }
    }
];
