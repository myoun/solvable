// Generated from https://backstage.solved.ac/api/v4/openapi by tools/openapi-gen. Do not edit.

export interface paths {
    "/api/v4/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {string} */
                            status: "ok" | "degraded" | "down";
                            /** Format: date-time */
                            timestamp: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/oauth/token": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            access_token: string;
                            /** @enum {string} */
                            token_type: "Bearer";
                            expires_in: number;
                            refresh_token?: string;
                            scope: string;
                        };
                    };
                };
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: string;
                            error_description?: string;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: string;
                            error_description?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/oauth/revoke": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": Record<string, never>;
                    };
                };
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: string;
                            error_description?: string;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: string;
                            error_description?: string;
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            id: number;
                            handle: string;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            settings: {
                                /** @enum {string} */
                                theme: "system" | "light" | "ivory" | "dim" | "dark";
                                /** @enum {string} */
                                iconTheme: "default" | "legacy";
                                /** @enum {string} */
                                iconSchemeSolved: "show" | "warn" | "hide";
                                /** @enum {string} */
                                iconSchemeUnsolved: "show" | "warn" | "hide";
                                /** @enum {string} */
                                iconSchemeHover: "show" | "warn" | "hide";
                                /** @enum {string} */
                                iconWarnMode: "relative" | "absolute";
                                iconWarnRelative: number;
                                iconWarnAbsolute: number;
                                alwaysShowUnrated: boolean;
                                alwaysShowUnratable: boolean;
                                /** @enum {string} */
                                problemIdDisplay: "judge" | "solvedac";
                                /** @enum {string} */
                                problemClickAction: "overview" | "contribute" | "judge";
                                /** @enum {string} */
                                problemDuplicateChoice: "first" | "last" | "mostSolved" | "leastSolved";
                                judgeOrder: string[];
                                /** @enum {string} */
                                showSolvedUserCount: "show" | "solved-only" | "hide";
                                /** @enum {string} */
                                showVotedUserCount: "show" | "solved-only" | "hide";
                                /** @enum {string} */
                                showTagButton: "show" | "solved-only" | "hide";
                                /** @enum {string} */
                                tagDisplayLanguage: "identifier" | "ko" | "en" | "ja";
                                /** @enum {string} */
                                problemSort: "id" | "level" | "solved" | "average_try" | "random";
                                /** @enum {string} */
                                problemSortDirection: "asc" | "desc";
                                problemDefaultFilter: string;
                                showOriginalTitle: boolean;
                                showOriginalContest: boolean;
                                /** @enum {string} */
                                sourceLevelAllSolved: "show" | "hide";
                                /** @enum {string} */
                                sourceLevelPartlySolved: "show" | "partial-if-ascending" | "partial" | "hide";
                                /** @enum {string} */
                                sourceLevelUnsolved: "show" | "hide";
                                /** @enum {string} */
                                sourceLevelHover: "show" | "hide";
                                /** @enum {string} */
                                sourceLevelDisplay: "dots" | "gradient" | "none";
                                /** @enum {string} */
                                sourceSort: "default" | "name" | "size" | "p25" | "p50" | "p75";
                                /** @enum {string} */
                                sourceSortDirection: "asc" | "desc";
                                /** @enum {string} */
                                sourceOrderType: "show" | "partly-solved" | "all-solved" | "hide";
                                /** @enum {string} */
                                sourceOrderHover: "show" | "hide";
                            };
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": {
                        /** @enum {string|null} */
                        theme?: "system" | "light" | "ivory" | "dim" | "dark" | null;
                        /** @enum {string|null} */
                        iconTheme?: "default" | "legacy" | null;
                        /** @enum {string|null} */
                        iconSchemeSolved?: "show" | "warn" | "hide" | null;
                        /** @enum {string|null} */
                        iconSchemeUnsolved?: "show" | "warn" | "hide" | null;
                        /** @enum {string|null} */
                        iconSchemeHover?: "show" | "warn" | "hide" | null;
                        /** @enum {string|null} */
                        iconWarnMode?: "relative" | "absolute" | null;
                        iconWarnRelative?: number | null;
                        iconWarnAbsolute?: number | null;
                        alwaysShowUnrated?: boolean | null;
                        alwaysShowUnratable?: boolean | null;
                        /** @enum {string|null} */
                        problemIdDisplay?: "judge" | "solvedac" | null;
                        /** @enum {string|null} */
                        problemClickAction?: "overview" | "contribute" | "judge" | null;
                        /** @enum {string|null} */
                        problemDuplicateChoice?: "first" | "last" | "mostSolved" | "leastSolved" | null;
                        judgeOrder?: string[] | null;
                        /** @enum {string|null} */
                        showSolvedUserCount?: "show" | "solved-only" | "hide" | null;
                        /** @enum {string|null} */
                        showVotedUserCount?: "show" | "solved-only" | "hide" | null;
                        /** @enum {string|null} */
                        showTagButton?: "show" | "solved-only" | "hide" | null;
                        /** @enum {string|null} */
                        tagDisplayLanguage?: "identifier" | "ko" | "en" | "ja" | null;
                        /** @enum {string|null} */
                        problemSort?: "id" | "level" | "solved" | "average_try" | "random" | null;
                        /** @enum {string|null} */
                        problemSortDirection?: "asc" | "desc" | null;
                        problemDefaultFilter?: string | null;
                        showOriginalTitle?: boolean | null;
                        showOriginalContest?: boolean | null;
                        /** @enum {string|null} */
                        sourceLevelAllSolved?: "show" | "hide" | null;
                        /** @enum {string|null} */
                        sourceLevelPartlySolved?: "show" | "partial-if-ascending" | "partial" | "hide" | null;
                        /** @enum {string|null} */
                        sourceLevelUnsolved?: "show" | "hide" | null;
                        /** @enum {string|null} */
                        sourceLevelHover?: "show" | "hide" | null;
                        /** @enum {string|null} */
                        sourceLevelDisplay?: "dots" | "gradient" | "none" | null;
                        /** @enum {string|null} */
                        sourceSort?: "default" | "name" | "size" | "p25" | "p50" | "p75" | null;
                        /** @enum {string|null} */
                        sourceSortDirection?: "asc" | "desc" | null;
                        /** @enum {string|null} */
                        sourceOrderType?: "show" | "partly-solved" | "all-solved" | "hide" | null;
                        /** @enum {string|null} */
                        sourceOrderHover?: "show" | "hide" | null;
                    };
                };
            };
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            settings: {
                                /** @enum {string} */
                                theme: "system" | "light" | "ivory" | "dim" | "dark";
                                /** @enum {string} */
                                iconTheme: "default" | "legacy";
                                /** @enum {string} */
                                iconSchemeSolved: "show" | "warn" | "hide";
                                /** @enum {string} */
                                iconSchemeUnsolved: "show" | "warn" | "hide";
                                /** @enum {string} */
                                iconSchemeHover: "show" | "warn" | "hide";
                                /** @enum {string} */
                                iconWarnMode: "relative" | "absolute";
                                iconWarnRelative: number;
                                iconWarnAbsolute: number;
                                alwaysShowUnrated: boolean;
                                alwaysShowUnratable: boolean;
                                /** @enum {string} */
                                problemIdDisplay: "judge" | "solvedac";
                                /** @enum {string} */
                                problemClickAction: "overview" | "contribute" | "judge";
                                /** @enum {string} */
                                problemDuplicateChoice: "first" | "last" | "mostSolved" | "leastSolved";
                                judgeOrder: string[];
                                /** @enum {string} */
                                showSolvedUserCount: "show" | "solved-only" | "hide";
                                /** @enum {string} */
                                showVotedUserCount: "show" | "solved-only" | "hide";
                                /** @enum {string} */
                                showTagButton: "show" | "solved-only" | "hide";
                                /** @enum {string} */
                                tagDisplayLanguage: "identifier" | "ko" | "en" | "ja";
                                /** @enum {string} */
                                problemSort: "id" | "level" | "solved" | "average_try" | "random";
                                /** @enum {string} */
                                problemSortDirection: "asc" | "desc";
                                problemDefaultFilter: string;
                                showOriginalTitle: boolean;
                                showOriginalContest: boolean;
                                /** @enum {string} */
                                sourceLevelAllSolved: "show" | "hide";
                                /** @enum {string} */
                                sourceLevelPartlySolved: "show" | "partial-if-ascending" | "partial" | "hide";
                                /** @enum {string} */
                                sourceLevelUnsolved: "show" | "hide";
                                /** @enum {string} */
                                sourceLevelHover: "show" | "hide";
                                /** @enum {string} */
                                sourceLevelDisplay: "dots" | "gradient" | "none";
                                /** @enum {string} */
                                sourceSort: "default" | "name" | "size" | "p25" | "p50" | "p75";
                                /** @enum {string} */
                                sourceSortDirection: "asc" | "desc";
                                /** @enum {string} */
                                sourceOrderType: "show" | "partly-solved" | "all-solved" | "hide";
                                /** @enum {string} */
                                sourceOrderHover: "show" | "hide";
                            };
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v4/account/profile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            profile: {
                                bio: string | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                countryCode: string | null;
                                showCountry: boolean;
                                gender: 0 | 1 | 2 | 9;
                                customGender: string | null;
                                pronouns: string | null;
                                showPronouns: boolean;
                                birthYear: number | null;
                                birthMonth: number | null;
                                birthDay: number | null;
                                showBirthday: boolean;
                                showBirthYear: boolean;
                                name: string | null;
                                nameNative: string | null;
                                showName: boolean;
                                showDiscord: boolean;
                                showIcpc: boolean;
                                backgroundId: number | null;
                            };
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/backgrounds": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            backgrounds: {
                                id: number;
                                key: string;
                                backgroundImageUrl: string;
                                fallbackBackgroundImageUrl: string | null;
                                thumbnailImageUrl: string | null;
                                thumbnailPlaceholder: string | null;
                                isIllust: boolean;
                                category: string;
                                createdAt: string;
                                acquiredAt: string | null;
                                ownedUserCount: number;
                            }[];
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/consents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            pending: {
                                /** @enum {string} */
                                slug: "tos" | "privacy";
                                version: string;
                                label: string;
                            }[];
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/standing": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            strikes: {
                                id: number;
                                problem: {
                                    problemId: number;
                                    subId: string;
                                    judgeIds: {
                                        ojId: string;
                                        problemId: string;
                                        subId: string;
                                        solverCount: number | null;
                                    }[];
                                    level: number;
                                    effectiveVoteCount: number;
                                    givesNoRating: boolean;
                                    isStandard: boolean;
                                    /** @enum {string|null} */
                                    userStatus: "solved" | "partial" | "tried" | null;
                                    title: string | null;
                                } | null;
                                /** @enum {string} */
                                category: "hate" | "disparagement" | "profanity" | "spam" | "personal-info" | "off-topic" | "troll-level" | "irrelevant-tags";
                                text: string;
                                /** @enum {string} */
                                action: "hidden" | "removed";
                                createdAt: string;
                                seen: boolean;
                                restored: boolean;
                                appeal: {
                                    text: string;
                                    /** @enum {string} */
                                    status: "pending" | "granted" | "denied";
                                    appealedAt: string;
                                    response: string | null;
                                } | null;
                                appealable: boolean;
                                strikeCleared: boolean;
                                strikeExpiresAt: string | null;
                            }[];
                            bans: {
                                /** @enum {string} */
                                banType: "rating" | "vote";
                                /** @enum {string|null} */
                                banReason: "vote_troll_level" | "vote_hate_speech" | "vote_disparagement" | "vote_profanity" | "vote_multi_account" | "vote_repeat_offence" | "rating_copied_code" | "other" | "rating_auto_pace" | "vote_automated" | "vote_comment_strikes" | "vote_mark_abuse" | null;
                                reason: string;
                                until: string;
                            }[];
                            priorStrikeBans: number;
                            nextBanDays: number;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/bans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                /** @enum {string} */
                                banType: "rating" | "vote";
                                /** @enum {string|null} */
                                banReason: "vote_troll_level" | "vote_hate_speech" | "vote_disparagement" | "vote_profanity" | "vote_multi_account" | "vote_repeat_offence" | "rating_copied_code" | "other" | "rating_auto_pace" | "vote_automated" | "vote_comment_strikes" | "vote_mark_abuse" | null;
                                reason: string;
                                until: string;
                                id: number;
                                appealable: boolean;
                                appeal: {
                                    /** @enum {string} */
                                    status: "pending" | "granted" | "denied";
                                    text: string;
                                    appealedAt: string;
                                    response: string | null;
                                } | null;
                            }[];
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/affiliations/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            id: number;
                            affiliationId: number;
                            name: string;
                            /** @enum {string} */
                            type: "undefined" | "university" | "high_school" | "middle_school" | "elementary_school" | "company" | "community";
                            countryCode: string | null;
                            logoImageUrl: string | null;
                            logoThumbnailUrl: string | null;
                            color: string | null;
                            website: string | null;
                            rating: number;
                            userCount: number;
                            solvedCount: number;
                            voteCount: number;
                            displayName: string;
                            rank: number;
                            rankedOf: number;
                            typeRank: number;
                            typeRankedOf: number;
                            tierCounts: number[];
                            ratingByProblemsSum: number;
                            ratingByClass: number;
                            ratingBySolvedCount: number;
                            ratingProblemsHistogram: number[];
                            ratingClass: number;
                            ratingClassPlus: boolean;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/problems": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    q?: string;
                    sort?: "id" | "level" | "solved" | "average_try" | "random";
                    direction?: "asc" | "desc";
                    seed?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            problems: {
                                id: number;
                                problemId: number;
                                subId: string;
                                judgeIds: {
                                    ojId: string;
                                    problemId: string;
                                    subId: string;
                                    solverCount: number | null;
                                }[];
                                level: number;
                                levelAverage: number;
                                levelStdev: number;
                                isStandard: boolean;
                                votedUserCount: number;
                                effectiveVoteCount: number;
                                solvedUserCount: number;
                                givesNoRating: boolean;
                                noRatingReasons: ("unofficial" | "legacy" | "staff" | "unsettled" | "judgeOff")[];
                                noRatingWarnings: {
                                    /** @enum {string} */
                                    type: "same" | "searchable" | "wrong-inputs" | "insufficient-conditions" | "no-special-judge" | "wrong-conditions" | "wrong-statement";
                                    problem: {
                                        problemId: number;
                                        subId: string;
                                        judgeIds: {
                                            ojId: string;
                                            problemId: string;
                                            subId: string;
                                            solverCount: number | null;
                                        }[];
                                        level: number;
                                        effectiveVoteCount: number;
                                        givesNoRating: boolean;
                                        isStandard: boolean;
                                        /** @enum {string|null} */
                                        userStatus: "solved" | "partial" | "tried" | null;
                                    } | null;
                                }[];
                                titles: {
                                    language: string;
                                    title: string;
                                    isOriginal: boolean;
                                    latex: boolean;
                                    html: boolean;
                                }[];
                                /** @enum {string|null} */
                                userStatus: "solved" | "partial" | "tried" | null;
                                contests: {
                                    id: number;
                                    displayId: string;
                                    name: string;
                                    abbreviation: string | null;
                                }[];
                                tags: {
                                    id: number;
                                    key: string;
                                    isMeta: boolean;
                                }[];
                                viewerFolders: {
                                    slug: string;
                                    name: string;
                                    /** @enum {string|null} */
                                    color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                                }[];
                            }[];
                            total: number;
                            page: number;
                            pageSize: number;
                            diagnostics?: {
                                start: number;
                                end: number;
                                /** @enum {string} */
                                severity: "error" | "warning";
                                /** @enum {string} */
                                code: "unknown-filter" | "unimplemented-filter" | "empty-value" | "invalid-value" | "unknown-lang" | "invalid-boolean" | "unclosed-quote" | "unmatched-paren" | "dangling-operator" | "ignored-input" | "unknown-handle" | "unknown-tag" | "me-without-viewer";
                                messageKey: string;
                                message: string;
                                data?: {
                                    [key: string]: string;
                                };
                            }[];
                            seed?: string;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/search/random-problem": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    q?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            id: number;
                            problemId: number;
                            subId: string;
                            judgeIds: {
                                ojId: string;
                                problemId: string;
                                subId: string;
                                solverCount: number | null;
                            }[];
                            level: number;
                            levelAverage: number;
                            levelStdev: number;
                            isStandard: boolean;
                            votedUserCount: number;
                            effectiveVoteCount: number;
                            solvedUserCount: number;
                            givesNoRating: boolean;
                            noRatingReasons: ("unofficial" | "legacy" | "staff" | "unsettled" | "judgeOff")[];
                            noRatingWarnings: {
                                /** @enum {string} */
                                type: "same" | "searchable" | "wrong-inputs" | "insufficient-conditions" | "no-special-judge" | "wrong-conditions" | "wrong-statement";
                                problem: {
                                    problemId: number;
                                    subId: string;
                                    judgeIds: {
                                        ojId: string;
                                        problemId: string;
                                        subId: string;
                                        solverCount: number | null;
                                    }[];
                                    level: number;
                                    effectiveVoteCount: number;
                                    givesNoRating: boolean;
                                    isStandard: boolean;
                                    /** @enum {string|null} */
                                    userStatus: "solved" | "partial" | "tried" | null;
                                } | null;
                            }[];
                            titles: {
                                language: string;
                                title: string;
                                isOriginal: boolean;
                                latex: boolean;
                                html: boolean;
                            }[];
                            /** @enum {string|null} */
                            userStatus: "solved" | "partial" | "tried" | null;
                            contests: {
                                id: number;
                                displayId: string;
                                name: string;
                                abbreviation: string | null;
                            }[];
                            tags: {
                                id: number;
                                key: string;
                                isMeta: boolean;
                            }[];
                            viewerFolders: {
                                slug: string;
                                name: string;
                                /** @enum {string|null} */
                                color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/search/analyze": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    q?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            diagnostics: {
                                start: number;
                                end: number;
                                /** @enum {string} */
                                severity: "error" | "warning";
                                /** @enum {string} */
                                code: "unknown-filter" | "unimplemented-filter" | "empty-value" | "invalid-value" | "unknown-lang" | "invalid-boolean" | "unclosed-quote" | "unmatched-paren" | "dangling-operator" | "ignored-input" | "unknown-handle" | "unknown-tag" | "me-without-viewer";
                                messageKey: string;
                                message: string;
                                data?: {
                                    [key: string]: string;
                                };
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/problems/{problemId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    sub?: string;
                };
                header?: never;
                path: {
                    problemId: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            id: number;
                            problemId: number;
                            subId: string;
                            judgeIds: {
                                ojId: string;
                                problemId: string;
                                subId: string;
                                solverCount: number | null;
                            }[];
                            level: number;
                            levelAverage: number;
                            levelStdev: number;
                            isStandard: boolean;
                            votedUserCount: number;
                            effectiveVoteCount: number;
                            solvedUserCount: number;
                            givesNoRating: boolean;
                            noRatingReasons: ("unofficial" | "legacy" | "staff" | "unsettled" | "judgeOff")[];
                            noRatingWarnings: {
                                /** @enum {string} */
                                type: "same" | "searchable" | "wrong-inputs" | "insufficient-conditions" | "no-special-judge" | "wrong-conditions" | "wrong-statement";
                                problem: {
                                    problemId: number;
                                    subId: string;
                                    judgeIds: {
                                        ojId: string;
                                        problemId: string;
                                        subId: string;
                                        solverCount: number | null;
                                    }[];
                                    level: number;
                                    effectiveVoteCount: number;
                                    givesNoRating: boolean;
                                    isStandard: boolean;
                                    /** @enum {string|null} */
                                    userStatus: "solved" | "partial" | "tried" | null;
                                } | null;
                            }[];
                            titles: {
                                language: string;
                                title: string;
                                isOriginal: boolean;
                                latex: boolean;
                                html: boolean;
                            }[];
                            /** @enum {string|null} */
                            userStatus: "solved" | "partial" | "tried" | null;
                            contests: {
                                id: number;
                                displayId: string;
                                name: string;
                                abbreviation: string | null;
                            }[];
                            tags: {
                                id: number;
                                key: string;
                                isMeta: boolean;
                            }[];
                            ojLinks: {
                                ojId: string;
                                ojName: string;
                                nativeProblemId: string;
                                url: string;
                                logoUrl: string | null;
                                logoDarkUrl: string | null;
                            }[];
                            mergedFrom: {
                                problemId: number;
                                subId: string;
                                mergedAt: string;
                                reviewers: string[] | null;
                            }[];
                            credits: {
                                /** @enum {string} */
                                role: "authored" | "adapted" | "rewritten" | "translated" | "reviewed" | "tested" | "illustrated" | "created-testcase" | "added-testcase" | "created-special-judge" | "added-condition" | "added-description" | "corrected-overall" | "corrected-description" | "corrected-condition" | "corrected-testcase" | "corrected-special-judge" | "corrected-time-limit" | "corrected-memory-limit" | "corrected-translation" | "corrected-typo" | "other";
                                people: {
                                    name: string;
                                    user: {
                                        id: number;
                                        handle: string;
                                        tier: number | null;
                                        /** Format: uri */
                                        profileImageUrl: string | null;
                                    } | null;
                                }[];
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            tags: {
                                id: number;
                                key: string;
                                isMeta: boolean;
                                parents: string[];
                                names: {
                                    [key: string]: string;
                                };
                                aliases: string[];
                                rated: boolean;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/me/tag-progress": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            counts: {
                                key: string;
                                problemCount: number;
                            }[];
                            items: {
                                key: string;
                                solved: number;
                                tried: number;
                            }[];
                            ratings: {
                                key: string;
                                rating: number;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/tags/{key}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    key: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            id: number;
                            key: string;
                            names: {
                                [key: string]: string;
                            };
                            aliases: string[];
                            parents: {
                                key: string;
                                names: {
                                    [key: string]: string;
                                };
                            }[];
                            children: {
                                key: string;
                                names: {
                                    [key: string]: string;
                                };
                            }[];
                            rated: boolean;
                            problemCount: number;
                            solvedCount: number | null;
                            levels: {
                                level: number;
                                count: number;
                                solved: number | null;
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/achievements/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            earned: number;
                            total: number;
                            past: number;
                            badges: number;
                            backgrounds: number;
                            recent: {
                                /** @enum {string} */
                                kind: "badge" | "background";
                                id: number;
                                key: string;
                                name: string;
                                imageUrl: string;
                                category: string;
                                addedAt: string;
                                acquiredAt: string;
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/badge-stand": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            chosen: boolean;
                            badges: {
                                /** @enum {string} */
                                kind: "badge" | "background";
                                id: number;
                                key: string;
                                name: string;
                                imageUrl: string;
                                category: string;
                                addedAt: string;
                                holderCount: number;
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/collection": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                    kind?: "badge" | "background";
                    sort?: "recent" | "rarity" | "name";
                    category?: string;
                    q?: string;
                    offset?: number | null;
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                /** @enum {string} */
                                kind: "badge" | "background";
                                id: number;
                                key: string;
                                name: string;
                                imageUrl: string;
                                category: string;
                                addedAt: string;
                                equipped: boolean;
                                acquiredAt: string | null;
                                holderCount: number | null;
                            }[];
                            total: number;
                            nextOffset: number | null;
                            counts: {
                                badge: number;
                                background: number;
                            };
                            categories: string[];
                            equipped: {
                                /** @enum {string} */
                                kind: "badge" | "background";
                                id: number;
                                key: string;
                                name: string;
                                imageUrl: string;
                                category: string;
                                addedAt: string;
                                equipped: boolean;
                                acquiredAt: string | null;
                                holderCount: number | null;
                            } | null;
                            equippedByKind: {
                                badge: {
                                    /** @enum {string} */
                                    kind: "badge" | "background";
                                    id: number;
                                    key: string;
                                    name: string;
                                    imageUrl: string;
                                    category: string;
                                    addedAt: string;
                                    equipped: boolean;
                                    acquiredAt: string | null;
                                    holderCount: number | null;
                                } | null;
                                background: {
                                    /** @enum {string} */
                                    kind: "badge" | "background";
                                    id: number;
                                    key: string;
                                    name: string;
                                    imageUrl: string;
                                    category: string;
                                    addedAt: string;
                                    equipped: boolean;
                                    acquiredAt: string | null;
                                    holderCount: number | null;
                                } | null;
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/achievements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                    vs?: string;
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            handle: string;
                            vsHandle: string | null;
                            items: {
                                id: number;
                                key: string;
                                series: string;
                                seriesOrder: number;
                                historic: boolean;
                                hidden: boolean;
                                name: string;
                                condition: string | null;
                                searchQuery: string | null;
                                shopKey: string | null;
                                rewards: {
                                    /** @enum {string} */
                                    kind: "badge" | "background";
                                    id: number;
                                    key: string;
                                    name: string;
                                    imageUrl: string;
                                    category: string;
                                    addedAt: string;
                                }[];
                                holderCount: number;
                                earnedAt: string | null;
                                progress: {
                                    current: number;
                                    target: number;
                                } | null;
                                vs: {
                                    earnedAt: string | null;
                                } | null;
                            }[];
                            userCount: number;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/achievements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                id: number;
                                key: string;
                                series: string;
                                seriesOrder: number;
                                historic: boolean;
                                hidden: boolean;
                                name: string;
                                condition: string | null;
                                searchQuery: string | null;
                                shopKey: string | null;
                                rewards: {
                                    /** @enum {string} */
                                    kind: "badge" | "background";
                                    id: number;
                                    key: string;
                                    name: string;
                                    imageUrl: string;
                                    category: string;
                                    addedAt: string;
                                }[];
                                holderCount: number;
                                earnedAt: string | null;
                                progress: {
                                    current: number;
                                    target: number;
                                } | null;
                            }[];
                            userCount: number;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/achievements/for-problem/{problemId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path: {
                    problemId: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                key: string;
                                name: string;
                                condition: string | null;
                                rewards: {
                                    /** @enum {string} */
                                    kind: "badge" | "background";
                                    id: number;
                                    key: string;
                                    name: string;
                                    imageUrl: string;
                                    category: string;
                                    addedAt: string;
                                }[];
                                holderCount: number;
                                earnedAt: string | null;
                                /** @enum {string} */
                                relation: "unlocks" | "counts";
                                byLevel: boolean;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/achievements/items/{kind}/{key}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path: {
                    kind: "badge" | "background";
                    key: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {string} */
                            kind: "badge" | "background";
                            id: number;
                            key: string;
                            name: string;
                            imageUrl: string;
                            category: string;
                            addedAt: string;
                            unlockedByDefault: boolean;
                            owned: boolean | null;
                            equipped: boolean | null;
                            background: {
                                key: string;
                                /** Format: uri */
                                backgroundImageUrl: string;
                                /** Format: uri */
                                fallbackBackgroundImageUrl: string | null;
                                /** Format: uri */
                                backgroundVideoUrl: string | null;
                                thumbnailPlaceholder: string | null;
                                isIllust: boolean;
                                displayName: string | null;
                                authors: {
                                    key: string;
                                    displayName: string | null;
                                    role: string;
                                    authorUrl: string | null;
                                    handle: string | null;
                                    twitter: string | null;
                                    instagram: string | null;
                                }[];
                            } | null;
                            credits: {
                                key: string;
                                displayName: string | null;
                                role: string;
                                authorUrl: string | null;
                                handle: string | null;
                                twitter: string | null;
                                instagram: string | null;
                            }[];
                            userCount: number;
                            achievements: {
                                key: string;
                                name: string;
                                condition: string | null;
                                historic: boolean;
                                hidden: boolean;
                                holderCount: number;
                                earnedAt: string | null;
                                problems: {
                                    problemId: number;
                                    judgeIds: {
                                        ojId: string;
                                        problemId: string;
                                        subId: string;
                                        solverCount: number | null;
                                    }[];
                                    level: number;
                                    effectiveVoteCount: number;
                                    givesNoRating: boolean;
                                    isStandard: boolean;
                                    titles: {
                                        language: string;
                                        title: string;
                                        isOriginal: boolean;
                                        latex: boolean;
                                        html: boolean;
                                    }[];
                                    /** @enum {string|null} */
                                    userStatus: "solved" | "partial" | "tried" | null;
                                }[];
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/achievements/items/{kind}/{key}/holders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    sort?: "recent" | "first";
                    page?: number;
                };
                header?: never;
                path: {
                    kind: "badge" | "background";
                    key: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            unlockedByDefault: boolean;
                            total: number;
                            items: {
                                user: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                };
                                acquiredAt: string;
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/collection": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                    kind?: "badge" | "background";
                    sort?: "recent" | "rarity" | "name";
                    category?: string;
                    q?: string;
                    offset?: number | null;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                /** @enum {string} */
                                kind: "badge" | "background";
                                id: number;
                                key: string;
                                name: string;
                                imageUrl: string;
                                category: string;
                                addedAt: string;
                                equipped: boolean;
                                acquiredAt: string | null;
                                holderCount: number | null;
                            }[];
                            total: number;
                            nextOffset: number | null;
                            counts: {
                                badge: number;
                                background: number;
                            };
                            categories: string[];
                            equipped: {
                                /** @enum {string} */
                                kind: "badge" | "background";
                                id: number;
                                key: string;
                                name: string;
                                imageUrl: string;
                                category: string;
                                addedAt: string;
                                equipped: boolean;
                                acquiredAt: string | null;
                                holderCount: number | null;
                            } | null;
                            equippedByKind: {
                                badge: {
                                    /** @enum {string} */
                                    kind: "badge" | "background";
                                    id: number;
                                    key: string;
                                    name: string;
                                    imageUrl: string;
                                    category: string;
                                    addedAt: string;
                                    equipped: boolean;
                                    acquiredAt: string | null;
                                    holderCount: number | null;
                                } | null;
                                background: {
                                    /** @enum {string} */
                                    kind: "badge" | "background";
                                    id: number;
                                    key: string;
                                    name: string;
                                    imageUrl: string;
                                    category: string;
                                    addedAt: string;
                                    equipped: boolean;
                                    acquiredAt: string | null;
                                    holderCount: number | null;
                                } | null;
                            };
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/items": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                key: string;
                                /** @enum {string} */
                                kind: "consumable" | "equippable" | "voucher" | "keepsake";
                                effect: string | null;
                                name: string;
                                description: string;
                                imageUrl: string;
                                units: number;
                                maxUnits: number;
                                usable: boolean;
                                equipped: boolean | null;
                                progress: {
                                    held: number;
                                    total: number;
                                } | null;
                                stacks: {
                                    units: number;
                                    expiresAt: string | null;
                                    day: string | null;
                                    usable: boolean;
                                    counted: boolean;
                                }[];
                            }[];
                            streakThemes: {
                                equipped: string;
                                owned: {
                                    theme: string;
                                    acquiredAt: string | null;
                                }[];
                            };
                            vacation: {
                                fromDay: string;
                                /** @enum {string} */
                                source: "item" | "launch";
                            } | null;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/wallet": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            stardusts: number;
                            today: {
                                day: string;
                                earned: number;
                                cap: number;
                            };
                            earnings: {
                                firstSolve: number;
                                solve: number;
                                contribute: number;
                                welcomePerSolve: number;
                                welcomeMax: number;
                            };
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/wallet/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    month?: string;
                    lang?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            month: string;
                            moves: {
                                id: number;
                                delta: number;
                                balanceAfter: number;
                                /** @enum {string} */
                                reason: "migration" | "welcome" | "first_solve" | "solve" | "contribute" | "shop_purchase" | "redeem" | "admin";
                                at: string;
                                day: string | null;
                                problem: {
                                    problemId: number;
                                    subId: string;
                                    judgeIds: {
                                        ojId: string;
                                        problemId: string;
                                        subId: string;
                                        solverCount: number | null;
                                    }[];
                                    level: number;
                                    effectiveVoteCount: number;
                                    givesNoRating: boolean;
                                    isStandard: boolean;
                                    /** @enum {string|null} */
                                    userStatus: "solved" | "partial" | "tried" | null;
                                    titles: {
                                        language: string;
                                        title: string;
                                        isOriginal: boolean;
                                        latex: boolean;
                                        html: boolean;
                                    }[];
                                } | null;
                                label: string | null;
                            }[];
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/search/suggest": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query: {
                    topic: string;
                    value?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            suggestions: {
                                value: string;
                                detail: string | null;
                                tier: number | null;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/rankings/rivals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            me: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                            } | null;
                            mePage: number | null;
                            total: number;
                            page: number;
                            pageSize: number;
                            items: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                                isRival: boolean;
                                isReverseRival: boolean;
                            }[];
                            rivalCount: number;
                            reverseRivalCount: number;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/rankings/reverse-rivals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            me: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                            } | null;
                            mePage: number | null;
                            total: number;
                            page: number;
                            pageSize: number;
                            items: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                                isRival: boolean;
                                isReverseRival: boolean;
                            }[];
                            rivalCount: number;
                            reverseRivalCount: number;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/rankings/users/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query: {
                    q: string;
                    sort?: "rating" | "solved" | "contribution";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            exact: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                                page: number;
                            } | null;
                            items: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                                page: number;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/rankings/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    sort?: "rating" | "solved" | "contribution";
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            me: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                            } | null;
                            mePage: number | null;
                            total: number;
                            page: number;
                            pageSize: number;
                            items: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/rankings/regions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            regions: {
                                countryCode: string;
                                userCount: number;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/rankings/regions/{countryCode}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                };
                header?: never;
                path: {
                    countryCode: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            me: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                            } | null;
                            mePage: number | null;
                            total: number;
                            page: number;
                            pageSize: number;
                            items: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/rankings/affiliations/{affiliationId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                };
                header?: never;
                path: {
                    affiliationId: number | null;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            me: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                            } | null;
                            mePage: number | null;
                            total: number;
                            page: number;
                            pageSize: number;
                            items: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/rankings/affiliations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    q?: string;
                    lang?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            affiliations: {
                                id: number;
                                affiliationId: number;
                                name: string;
                                /** @enum {string} */
                                type: "undefined" | "university" | "high_school" | "middle_school" | "elementary_school" | "company" | "community";
                                userCount: number;
                                logoThumbnailUrl: string | null;
                                color: string | null;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/rankings/affiliation-board": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    type?: "undefined" | "university" | "high_school" | "middle_school" | "elementary_school" | "company" | "community";
                    lang?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            mine: {
                                id: number;
                                affiliationId: number;
                                name: string;
                                /** @enum {string} */
                                type: "undefined" | "university" | "high_school" | "middle_school" | "elementary_school" | "company" | "community";
                                logoThumbnailUrl: string | null;
                                color: string | null;
                                rank: number;
                                globalRank: number | null;
                                rating: number;
                                userCount: number;
                                solvedCount: number;
                                page: number;
                            }[];
                            total: number;
                            page: number;
                            pageSize: number;
                            items: {
                                id: number;
                                affiliationId: number;
                                name: string;
                                /** @enum {string} */
                                type: "undefined" | "university" | "high_school" | "middle_school" | "elementary_school" | "company" | "community";
                                logoThumbnailUrl: string | null;
                                color: string | null;
                                rank: number;
                                globalRank: number | null;
                                rating: number;
                                userCount: number;
                                solvedCount: number;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/rankings/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            tags: {
                                key: string;
                                ratingTagIndex: number;
                                displayName: string;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/rankings/tags/{key}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                };
                header?: never;
                path: {
                    key: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            me: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                            } | null;
                            mePage: number | null;
                            total: number;
                            page: number;
                            pageSize: number;
                            items: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                                rank: number;
                                rating: number;
                                solvedCount: number;
                                voteCount: number;
                                reputation: number;
                                class: number;
                                classPlus: boolean;
                                tagRating: number | null;
                                globalRank: number | null;
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/sources": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            groups: {
                                id: number;
                                name: string;
                                abbreviation: string | null;
                                groupCount: number;
                                contestCount: number;
                                problemCount: number | null;
                                solvedCount: number | null;
                                level: {
                                    q25: number;
                                    q50: number;
                                    q75: number;
                                    tierCounts: number[];
                                    ratedCount: number;
                                    /** @enum {string|null} */
                                    order: "ascending" | "random" | "mixed" | null;
                                    progress: {
                                        solved: number;
                                        through: {
                                            q25: boolean;
                                            q50: boolean;
                                            q75: boolean;
                                        };
                                    } | null;
                                } | null;
                                /** @enum {string|null} */
                                order: "ascending" | "random" | "mixed" | null;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/sources/groups/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            group: {
                                id: number;
                                name: string;
                                abbreviation: string | null;
                                groupCount: number;
                                contestCount: number;
                                problemCount: number | null;
                                solvedCount: number | null;
                                level: {
                                    q25: number;
                                    q50: number;
                                    q75: number;
                                    tierCounts: number[];
                                    ratedCount: number;
                                    /** @enum {string|null} */
                                    order: "ascending" | "random" | "mixed" | null;
                                    progress: {
                                        solved: number;
                                        through: {
                                            q25: boolean;
                                            q50: boolean;
                                            q75: boolean;
                                        };
                                    } | null;
                                } | null;
                                /** @enum {string|null} */
                                order: "ascending" | "random" | "mixed" | null;
                            };
                            path: {
                                id: number;
                                name: string;
                            }[];
                            links: {
                                ojId: string;
                                ojName: string;
                                url: string;
                            }[];
                            query: string | null;
                            groups: {
                                id: number;
                                name: string;
                                abbreviation: string | null;
                                groupCount: number;
                                contestCount: number;
                                problemCount: number | null;
                                solvedCount: number | null;
                                level: {
                                    q25: number;
                                    q50: number;
                                    q75: number;
                                    tierCounts: number[];
                                    ratedCount: number;
                                    /** @enum {string|null} */
                                    order: "ascending" | "random" | "mixed" | null;
                                    progress: {
                                        solved: number;
                                        through: {
                                            q25: boolean;
                                            q50: boolean;
                                            q75: boolean;
                                        };
                                    } | null;
                                } | null;
                                /** @enum {string|null} */
                                order: "ascending" | "random" | "mixed" | null;
                            }[];
                            contests: {
                                id: number;
                                name: string;
                                abbreviation: string | null;
                                /** Format: date-time */
                                startsAt: string | null;
                                problemCount: number;
                                solvedCount: number | null;
                                level: {
                                    q25: number;
                                    q50: number;
                                    q75: number;
                                    tierCounts: number[];
                                    ratedCount: number;
                                    /** @enum {string|null} */
                                    order: "ascending" | "random" | "mixed" | null;
                                    progress: {
                                        solved: number;
                                        through: {
                                            q25: boolean;
                                            q50: boolean;
                                            q75: boolean;
                                        };
                                    } | null;
                                } | null;
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/sources/contests/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            contest: {
                                id: number;
                                name: string;
                                abbreviation: string | null;
                                /** Format: date-time */
                                startsAt: string | null;
                                problemCount: number;
                                solvedCount: number | null;
                                level: {
                                    q25: number;
                                    q50: number;
                                    q75: number;
                                    tierCounts: number[];
                                    ratedCount: number;
                                    /** @enum {string|null} */
                                    order: "ascending" | "random" | "mixed" | null;
                                    progress: {
                                        solved: number;
                                        through: {
                                            q25: boolean;
                                            q50: boolean;
                                            q75: boolean;
                                        };
                                    } | null;
                                } | null;
                                url: string | null;
                                venue: string | null;
                            };
                            path: {
                                id: number;
                                name: string;
                            }[];
                            links: {
                                ojId: string;
                                ojName: string;
                                url: string;
                            }[];
                            query: string | null;
                            problems: {
                                numberInContest: string;
                                problem: {
                                    id: number;
                                    problemId: number;
                                    subId: string;
                                    judgeIds: {
                                        ojId: string;
                                        problemId: string;
                                        subId: string;
                                        solverCount: number | null;
                                    }[];
                                    level: number;
                                    levelAverage: number;
                                    levelStdev: number;
                                    isStandard: boolean;
                                    votedUserCount: number;
                                    effectiveVoteCount: number;
                                    solvedUserCount: number;
                                    givesNoRating: boolean;
                                    noRatingReasons: ("unofficial" | "legacy" | "staff" | "unsettled" | "judgeOff")[];
                                    noRatingWarnings: {
                                        /** @enum {string} */
                                        type: "same" | "searchable" | "wrong-inputs" | "insufficient-conditions" | "no-special-judge" | "wrong-conditions" | "wrong-statement";
                                        problem: {
                                            problemId: number;
                                            subId: string;
                                            judgeIds: {
                                                ojId: string;
                                                problemId: string;
                                                subId: string;
                                                solverCount: number | null;
                                            }[];
                                            level: number;
                                            effectiveVoteCount: number;
                                            givesNoRating: boolean;
                                            isStandard: boolean;
                                            /** @enum {string|null} */
                                            userStatus: "solved" | "partial" | "tried" | null;
                                        } | null;
                                    }[];
                                    titles: {
                                        language: string;
                                        title: string;
                                        isOriginal: boolean;
                                        latex: boolean;
                                        html: boolean;
                                    }[];
                                    /** @enum {string|null} */
                                    userStatus: "solved" | "partial" | "tried" | null;
                                    contests: {
                                        id: number;
                                        displayId: string;
                                        name: string;
                                        abbreviation: string | null;
                                    }[];
                                    tags: {
                                        id: number;
                                        key: string;
                                        isMeta: boolean;
                                    }[];
                                    viewerFolders: {
                                        slug: string;
                                        name: string;
                                        /** @enum {string|null} */
                                        color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                                    }[];
                                };
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/sources/oj/{ojId}/groups/{nativeId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    ojId: string;
                    nativeId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            id: number;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/sources/oj/{ojId}/contests/{nativeId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    ojId: string;
                    nativeId: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            id: number;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/me/emoticons": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                key: string;
                                url: string;
                                category: string;
                                displayName: string | null;
                                owned: boolean;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/help/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            slug: string;
                            language: string;
                            title: string;
                            content: {
                                /** @enum {string} */
                                type: "doc";
                                content?: unknown[];
                            } & {
                                [key: string]: unknown;
                            };
                            updatedAt: string;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/site/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            problemsWithLevel: number;
                            users: number;
                            contributors: number;
                            contributions: number;
                            usersByTier: number[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/judges": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            judges: {
                                id: string;
                                name: string;
                                shortName: string | null;
                                logoUrl: string | null;
                                logoDarkUrl: string | null;
                                homepageUrl: string;
                                problemUrlPattern: string;
                                prefix: string;
                                idDigits: number;
                                aliases: string[];
                                listed: boolean;
                            }[];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/policies/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path: {
                    slug: "tos" | "tos_recurring" | "privacy" | "chrome_privacy" | "guideline" | "rules" | "developer_terms" | "partner_terms";
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {string} */
                            slug: "tos" | "tos_recurring" | "privacy" | "chrome_privacy" | "guideline" | "rules" | "developer_terms" | "partner_terms";
                            version: string;
                            label: string;
                            announcedAt: string | null;
                            effectiveAt: string;
                            language: string;
                            title: string;
                            content: {
                                /** @enum {string} */
                                format: "markdown";
                                body: string;
                            } | {
                                /** @enum {string} */
                                format: "tiptap";
                                doc: {
                                    /** @enum {string} */
                                    type: "doc";
                                    content?: unknown[];
                                } & {
                                    [key: string]: unknown;
                                };
                            };
                            revisedAt: string | null;
                            isCurrent: boolean;
                            currentLabel: string | null;
                            versions: {
                                version: string;
                                label: string;
                                announcedAt: string | null;
                                effectiveAt: string;
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/policies/{slug}/{ref}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path: {
                    slug: "tos" | "tos_recurring" | "privacy" | "chrome_privacy" | "guideline" | "rules" | "developer_terms" | "partner_terms";
                    ref: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {string} */
                            slug: "tos" | "tos_recurring" | "privacy" | "chrome_privacy" | "guideline" | "rules" | "developer_terms" | "partner_terms";
                            version: string;
                            label: string;
                            announcedAt: string | null;
                            effectiveAt: string;
                            language: string;
                            title: string;
                            content: {
                                /** @enum {string} */
                                format: "markdown";
                                body: string;
                            } | {
                                /** @enum {string} */
                                format: "tiptap";
                                doc: {
                                    /** @enum {string} */
                                    type: "doc";
                                    content?: unknown[];
                                } & {
                                    [key: string]: unknown;
                                };
                            };
                            revisedAt: string | null;
                            isCurrent: boolean;
                            currentLabel: string | null;
                            versions: {
                                version: string;
                                label: string;
                                announcedAt: string | null;
                                effectiveAt: string;
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/posts/notice": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                    page?: number;
                    q?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                path: string;
                                language: string;
                                title: string;
                                summary: string | null;
                                publishedAt: string;
                                pinned: boolean;
                                isNew: boolean;
                                coverImageUrl: string | null;
                            }[];
                            total: number;
                            page: number;
                            perPage: number;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/posts/notice/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {string} */
                            board: "notice" | "help";
                            path: string;
                            language: string;
                            languages: string[];
                            title: string;
                            summary: string | null;
                            content: {
                                /** @enum {string} */
                                type: "doc";
                                content?: unknown[];
                            } & {
                                [key: string]: unknown;
                            };
                            publishedAt: string;
                            updatedAt: string;
                            pinned: boolean;
                            coverImageUrl: string | null;
                            basisDate: string | null;
                            breadcrumbs: {
                                path: string;
                                title: string;
                            }[];
                            previous: {
                                path: string;
                                title: string;
                            } | null;
                            next: {
                                path: string;
                                title: string;
                            } | null;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/posts/help": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: components["schemas"]["HelpTreeNode"][];
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/posts/help/page": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query: {
                    lang?: string;
                    path: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            /** @enum {string} */
                            board: "notice" | "help";
                            path: string;
                            language: string;
                            languages: string[];
                            title: string;
                            summary: string | null;
                            content: {
                                /** @enum {string} */
                                type: "doc";
                                content?: unknown[];
                            } & {
                                [key: string]: unknown;
                            };
                            publishedAt: string;
                            updatedAt: string;
                            pinned: boolean;
                            coverImageUrl: string | null;
                            basisDate: string | null;
                            breadcrumbs: {
                                path: string;
                                title: string;
                            }[];
                            previous: {
                                path: string;
                                title: string;
                            } | null;
                            next: {
                                path: string;
                                title: string;
                            } | null;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/activity/days": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query: {
                    from: string;
                    to: string;
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            from: string;
                            to: string;
                            days: {
                                day: string;
                                solvedCount: number;
                                maxSolvedLevel: number;
                                ratingDelta: number;
                                freezeUsed: boolean;
                                streakRepaired: boolean;
                            }[];
                            maxSolvedCount: number;
                            currentStreak: number;
                            maxStreak: number;
                            theme: string | null;
                            firstActiveDay: string | null;
                            vacation: {
                                fromDay: string;
                                /** @enum {string} */
                                source: "item" | "launch";
                            } | null;
                            vacations: {
                                fromDay: string;
                                untilDay: string | null;
                            }[];
                            countedToday: boolean;
                            frozenYesterday: boolean;
                        };
                    };
                };
                400: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/activity/feed": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    before?: string;
                    from?: string;
                    to?: string;
                    limit?: number;
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            events: {
                                id: number;
                                /** @enum {string} */
                                type: "solved" | "unsolved" | "vote" | "rating" | "tier" | "solvedMilestone" | "voteMilestone";
                                occurredAt: string;
                                problem: {
                                    problemId: number;
                                    subId: string;
                                    judgeIds: {
                                        ojId: string;
                                        problemId: string;
                                        subId: string;
                                        solverCount: number | null;
                                    }[];
                                    level: number;
                                    effectiveVoteCount: number;
                                    givesNoRating: boolean;
                                    isStandard: boolean;
                                    titles: {
                                        language: string;
                                        title: string;
                                        isOriginal: boolean;
                                        latex: boolean;
                                        html: boolean;
                                    }[];
                                    /** @enum {string|null} */
                                    userStatus: "solved" | "partial" | "tried" | null;
                                } | null;
                                reason: string | null;
                                milestone: number | null;
                                payload?: unknown;
                            }[];
                            nextCursor: string | null;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/contributions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    limit?: number;
                    sort?: "recent" | "helpful";
                    only?: "scoring" | "helpful" | "vouched";
                    commented?: "true" | "false";
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                voteId: number;
                                problem: {
                                    problemId: number;
                                    subId: string;
                                    judgeIds: {
                                        ojId: string;
                                        problemId: string;
                                        subId: string;
                                        solverCount: number | null;
                                    }[];
                                    level: number;
                                    effectiveVoteCount: number;
                                    givesNoRating: boolean;
                                    isStandard: boolean;
                                    titles: {
                                        language: string;
                                        title: string;
                                        isOriginal: boolean;
                                        latex: boolean;
                                        html: boolean;
                                    }[];
                                    /** @enum {string|null} */
                                    userStatus: "solved" | "partial" | "tried" | null;
                                };
                                votedAt: string;
                                points: number;
                                place: number | null;
                                vote: {
                                    id: number;
                                    user: {
                                        id: number;
                                        handle: string;
                                        tier: number | null;
                                        /** Format: uri */
                                        profileImageUrl: string | null;
                                    } | null;
                                    votedAt: string;
                                    level: number | null;
                                    weight: number;
                                    invalidated: boolean;
                                    notInCalculation: boolean;
                                    banned: boolean;
                                    superseded: boolean;
                                    cutoff: boolean;
                                    comment: string | null;
                                    commentLanguage: string | null;
                                    emoticonId: string | null;
                                    emoticon: {
                                        key: string;
                                        url: string;
                                    } | null;
                                    source: string;
                                    tags: {
                                        tag: {
                                            id: number;
                                            key: string;
                                            isMeta: boolean;
                                        } | null;
                                        legacyKey: string | null;
                                    }[];
                                    isStandard: boolean;
                                    marks: {
                                        score: number;
                                        counts: {
                                            helpful: number;
                                            unhelpful: number;
                                        } | null;
                                        /** @enum {string|null} */
                                        mine: "helpful" | "unhelpful" | null;
                                        own: boolean;
                                    } | null;
                                };
                            }[];
                            total: number;
                            hiddenCount: number;
                            page: number;
                            pageSize: number;
                            /** @enum {string} */
                            sort: "recent" | "helpful";
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/reputation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    range?: "90d" | "1y" | "all";
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            reputation: number;
                            scoringCount: number;
                            helpfulCount: number;
                            vouchedCount: number;
                            history: {
                                day: string;
                                value: number;
                            }[];
                            today: {
                                contributions: {
                                    count: number;
                                    max: number;
                                };
                                helpful: {
                                    earned: number;
                                    cap: number;
                                };
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/reputation/log": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    month?: string;
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            days: {
                                day: string;
                                change: number;
                                after: number;
                                capped: number;
                                items: {
                                    /** @enum {string} */
                                    kind: "contribution" | "helpful" | "unhelpful" | "markedUnhelpful" | "takedown";
                                    problem: {
                                        problemId: number;
                                        subId: string;
                                        judgeIds: {
                                            ojId: string;
                                            problemId: string;
                                            subId: string;
                                            solverCount: number | null;
                                        }[];
                                        level: number;
                                        effectiveVoteCount: number;
                                        givesNoRating: boolean;
                                        isStandard: boolean;
                                        titles: {
                                            language: string;
                                            title: string;
                                            isOriginal: boolean;
                                            latex: boolean;
                                            html: boolean;
                                        }[];
                                        /** @enum {string|null} */
                                        userStatus: "solved" | "partial" | "tried" | null;
                                    } | null;
                                    count: number;
                                    points: number;
                                }[];
                                others: {
                                    count: number;
                                    points: number;
                                } | null;
                            }[];
                            firstDay: string | null;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/rating/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    range?: "90d" | "1y" | "all";
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            history: {
                                day: string;
                                value: number;
                            }[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/duplicates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    view?: "open" | "closed" | "mine";
                    page?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                id: number;
                                proposer: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                } | null;
                                note: string | null;
                                /** @enum {string} */
                                status: "open" | "merging" | "merged" | "rejected" | "expired" | "withdrawn" | "invalid" | "failed" | "undone";
                                createdAt: string;
                                closesAt: string;
                                mergesAt: string;
                                closedAt: string | null;
                                counts: {
                                    merge: number;
                                    keep: number;
                                };
                                groups: {
                                    members: {
                                        problemId: number;
                                        subId: string;
                                        problem: {
                                            problemId: number;
                                            subId: string;
                                            judgeIds: {
                                                ojId: string;
                                                problemId: string;
                                                subId: string;
                                                solverCount: number | null;
                                            }[];
                                            level: number;
                                            effectiveVoteCount: number;
                                            givesNoRating: boolean;
                                            isStandard: boolean;
                                            titles: {
                                                language: string;
                                                title: string;
                                                isOriginal: boolean;
                                                latex: boolean;
                                                html: boolean;
                                            }[];
                                            /** @enum {string|null} */
                                            userStatus: "solved" | "partial" | "tried" | null;
                                        } | null;
                                    }[];
                                }[];
                                /** @enum {string|null} */
                                myVerdict: "merge" | "keep" | null;
                            }[];
                            total: number;
                            /** @enum {string|null} */
                            proposeRefusal: "SIGN_IN" | "TIER_TOO_LOW" | "EMAIL_UNVERIFIED" | "ACCOUNT_TOO_NEW" | "BANNED" | "REPUTATION_TOO_LOW" | "OWN_PROPOSAL" | "SAME_PERSON" | "CLOSED" | null;
                            /** @enum {string|null} */
                            reviewRefusal: "SIGN_IN" | "TIER_TOO_LOW" | "EMAIL_UNVERIFIED" | "ACCOUNT_TOO_NEW" | "BANNED" | "REPUTATION_TOO_LOW" | "OWN_PROPOSAL" | "SAME_PERSON" | "CLOSED" | null;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/duplicates/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    id: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            id: number;
                            proposer: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                            } | null;
                            note: string | null;
                            /** @enum {string} */
                            status: "open" | "merging" | "merged" | "rejected" | "expired" | "withdrawn" | "invalid" | "failed" | "undone";
                            createdAt: string;
                            closesAt: string;
                            mergesAt: string;
                            closedAt: string | null;
                            counts: {
                                merge: number;
                                keep: number;
                            };
                            groups: {
                                members: {
                                    problemId: number;
                                    subId: string;
                                    problem: {
                                        problemId: number;
                                        subId: string;
                                        judgeIds: {
                                            ojId: string;
                                            problemId: string;
                                            subId: string;
                                            solverCount: number | null;
                                        }[];
                                        level: number;
                                        effectiveVoteCount: number;
                                        givesNoRating: boolean;
                                        isStandard: boolean;
                                        titles: {
                                            language: string;
                                            title: string;
                                            isOriginal: boolean;
                                            latex: boolean;
                                            html: boolean;
                                        }[];
                                        /** @enum {string|null} */
                                        userStatus: "solved" | "partial" | "tried" | null;
                                    } | null;
                                }[];
                            }[];
                            /** @enum {string|null} */
                            myVerdict: "merge" | "keep" | null;
                            votes: {
                                user: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                } | null;
                                /** @enum {string} */
                                verdict: "merge" | "keep";
                                comment: string | null;
                                at: string;
                            }[];
                            /** @enum {string|null} */
                            reviewRefusal: "SIGN_IN" | "TIER_TOO_LOW" | "EMAIL_UNVERIFIED" | "ACCOUNT_TOO_NEW" | "BANNED" | "REPUTATION_TOO_LOW" | "OWN_PROPOSAL" | "SAME_PERSON" | "CLOSED" | null;
                            canWithdraw: boolean;
                            statusDetail: string | null;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/bookmarks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    sort?: "updated" | "problems";
                    q?: string;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            folders: {
                                slug: string;
                                name: string;
                                description: string;
                                /** @enum {string|null} */
                                color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                                /** @enum {string} */
                                visibility: "private" | "unlisted" | "public";
                                problemCount: number;
                                favoriteCount: number;
                                solvedCount: number | null;
                                owner: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                };
                                /** Format: date-time */
                                createdAt: string;
                                /** Format: date-time */
                                updatedAt: string;
                            }[];
                            total: number;
                            page: number;
                            pageSize: number;
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/bookmarks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            folders: {
                                slug: string;
                                name: string;
                                description: string;
                                /** @enum {string|null} */
                                color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                                /** @enum {string} */
                                visibility: "private" | "unlisted" | "public";
                                problemCount: number;
                                favoriteCount: number;
                                solvedCount: number | null;
                                owner: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                };
                                /** Format: date-time */
                                createdAt: string;
                                /** Format: date-time */
                                updatedAt: string;
                            }[];
                            total: number;
                            page: number;
                            pageSize: number;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/bookmarks/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                    sort?: "order" | "level" | "solved" | "average_try" | "id";
                    direction?: "asc" | "desc";
                    q?: string;
                };
                header?: never;
                path: {
                    handle: string;
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            folder: {
                                slug: string;
                                name: string;
                                description: string;
                                /** @enum {string|null} */
                                color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                                /** @enum {string} */
                                visibility: "private" | "unlisted" | "public";
                                problemCount: number;
                                favoriteCount: number;
                                solvedCount: number | null;
                                owner: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                };
                                /** Format: date-time */
                                createdAt: string;
                                /** Format: date-time */
                                updatedAt: string;
                            };
                            isOwner: boolean;
                            isFavorite: boolean | null;
                            levels: {
                                level: number;
                                count: number;
                                solved: number | null;
                            }[];
                            problems: {
                                problem: {
                                    id: number;
                                    problemId: number;
                                    subId: string;
                                    judgeIds: {
                                        ojId: string;
                                        problemId: string;
                                        subId: string;
                                        solverCount: number | null;
                                    }[];
                                    level: number;
                                    levelAverage: number;
                                    levelStdev: number;
                                    isStandard: boolean;
                                    votedUserCount: number;
                                    effectiveVoteCount: number;
                                    solvedUserCount: number;
                                    givesNoRating: boolean;
                                    noRatingReasons: ("unofficial" | "legacy" | "staff" | "unsettled" | "judgeOff")[];
                                    noRatingWarnings: {
                                        /** @enum {string} */
                                        type: "same" | "searchable" | "wrong-inputs" | "insufficient-conditions" | "no-special-judge" | "wrong-conditions" | "wrong-statement";
                                        problem: {
                                            problemId: number;
                                            subId: string;
                                            judgeIds: {
                                                ojId: string;
                                                problemId: string;
                                                subId: string;
                                                solverCount: number | null;
                                            }[];
                                            level: number;
                                            effectiveVoteCount: number;
                                            givesNoRating: boolean;
                                            isStandard: boolean;
                                            /** @enum {string|null} */
                                            userStatus: "solved" | "partial" | "tried" | null;
                                        } | null;
                                    }[];
                                    titles: {
                                        language: string;
                                        title: string;
                                        isOriginal: boolean;
                                        latex: boolean;
                                        html: boolean;
                                    }[];
                                    /** @enum {string|null} */
                                    userStatus: "solved" | "partial" | "tried" | null;
                                    contests: {
                                        id: number;
                                        displayId: string;
                                        name: string;
                                        abbreviation: string | null;
                                    }[];
                                    tags: {
                                        id: number;
                                        key: string;
                                        isMeta: boolean;
                                    }[];
                                    viewerFolders: {
                                        slug: string;
                                        name: string;
                                        /** @enum {string|null} */
                                        color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                                    }[];
                                };
                                note: string | null;
                                /** Format: date-time */
                                addedAt: string;
                            }[];
                            total: number;
                            page: number;
                            pageSize: number;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/bookmarks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    problemId?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            folders: {
                                slug: string;
                                name: string;
                                description: string;
                                /** @enum {string|null} */
                                color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                                /** @enum {string} */
                                visibility: "private" | "unlisted" | "public";
                                problemCount: number;
                                favoriteCount: number;
                                solvedCount: number | null;
                                owner: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                };
                                /** Format: date-time */
                                createdAt: string;
                                /** Format: date-time */
                                updatedAt: string;
                                containsProblem: boolean;
                            }[];
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": {
                        slug: string;
                        name: string;
                        /** @default  */
                        description?: string;
                        /**
                         * @default null
                         * @enum {string|null}
                         */
                        color?: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                        /**
                         * @default private
                         * @enum {string}
                         */
                        visibility?: "private" | "unlisted" | "public";
                    };
                };
            };
            responses: {
                201: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            slug: string;
                            name: string;
                            description: string;
                            /** @enum {string|null} */
                            color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                            /** @enum {string} */
                            visibility: "private" | "unlisted" | "public";
                            problemCount: number;
                            favoriteCount: number;
                            solvedCount: number | null;
                            owner: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                            };
                            /** Format: date-time */
                            createdAt: string;
                            /** Format: date-time */
                            updatedAt: string;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                422: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/bookmarks/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": {
                        slug?: string;
                        name?: string;
                        description?: string;
                        /** @enum {string|null} */
                        color?: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                        /** @enum {string} */
                        visibility?: "private" | "unlisted" | "public";
                    };
                };
            };
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            slug: string;
                            name: string;
                            description: string;
                            /** @enum {string|null} */
                            color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                            /** @enum {string} */
                            visibility: "private" | "unlisted" | "public";
                            problemCount: number;
                            favoriteCount: number;
                            solvedCount: number | null;
                            owner: {
                                id: number;
                                handle: string;
                                tier: number | null;
                                /** Format: uri */
                                profileImageUrl: string | null;
                            };
                            /** Format: date-time */
                            createdAt: string;
                            /** Format: date-time */
                            updatedAt: string;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v4/account/bookmarks/{slug}/problems": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": {
                        problemIds: number[];
                    };
                };
            };
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            folder: {
                                slug: string;
                                name: string;
                                description: string;
                                /** @enum {string|null} */
                                color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                                /** @enum {string} */
                                visibility: "private" | "unlisted" | "public";
                                problemCount: number;
                                favoriteCount: number;
                                solvedCount: number | null;
                                owner: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                };
                                /** Format: date-time */
                                createdAt: string;
                                /** Format: date-time */
                                updatedAt: string;
                            };
                            changed: number;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                422: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/bookmarks/{slug}/problems/remove": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": {
                        problemIds: number[];
                    };
                };
            };
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            folder: {
                                slug: string;
                                name: string;
                                description: string;
                                /** @enum {string|null} */
                                color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                                /** @enum {string} */
                                visibility: "private" | "unlisted" | "public";
                                problemCount: number;
                                favoriteCount: number;
                                solvedCount: number | null;
                                owner: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                };
                                /** Format: date-time */
                                createdAt: string;
                                /** Format: date-time */
                                updatedAt: string;
                            };
                            changed: number;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/bookmarks/{slug}/problems/{problemId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    slug: string;
                    problemId: number;
                };
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": {
                        note?: string | null;
                        before?: number | null;
                        after?: number;
                    };
                };
            };
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            folder: {
                                slug: string;
                                name: string;
                                description: string;
                                /** @enum {string|null} */
                                color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                                /** @enum {string} */
                                visibility: "private" | "unlisted" | "public";
                                problemCount: number;
                                favoriteCount: number;
                                solvedCount: number | null;
                                owner: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                };
                                /** Format: date-time */
                                createdAt: string;
                                /** Format: date-time */
                                updatedAt: string;
                            };
                            changed: number;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        trace?: never;
    };
    "/api/v4/account/bookmarks/order": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: {
                content: {
                    "application/json": {
                        slugs: string[];
                    };
                };
            };
            responses: {
                204: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content?: never;
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                409: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/bookmark-favorites": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    page?: number;
                };
                header?: never;
                path?: never;
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            folders: {
                                slug: string;
                                name: string;
                                description: string;
                                /** @enum {string|null} */
                                color: "red" | "violet" | "blue" | "teal" | "lime" | "yellow" | "orange" | null;
                                /** @enum {string} */
                                visibility: "private" | "unlisted" | "public";
                                problemCount: number;
                                favoriteCount: number;
                                solvedCount: number | null;
                                owner: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                };
                                /** Format: date-time */
                                createdAt: string;
                                /** Format: date-time */
                                updatedAt: string;
                            }[];
                            total: number;
                            page: number;
                            pageSize: number;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/account/bookmark-favorites/{handle}/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    handle: string;
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            isFavorite: boolean;
                            favoriteCount: number;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        delete: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    handle: string;
                    slug: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            isFavorite: boolean;
                            favoriteCount: number;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    lang?: string;
                };
                header?: never;
                path: {
                    handle: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            id: number;
                            handle: string;
                            tier: number | null;
                            /** Format: uri */
                            profileImageUrl: string | null;
                            bio: string | null;
                            rating: number;
                            solvedCount: number;
                            voteCount: number;
                            reputation: number;
                            maxStreak: number;
                            currentStreak: number;
                            streakVacation: {
                                fromDay: string;
                                /** @enum {string} */
                                source: "item" | "launch";
                            } | null;
                            streakCountedToday: boolean;
                            streakFrozenYesterday: boolean;
                            noRatingSolvedCount: number;
                            streakTheme: string | null;
                            background: {
                                key: string;
                                /** Format: uri */
                                backgroundImageUrl: string;
                                /** Format: uri */
                                fallbackBackgroundImageUrl: string | null;
                                /** Format: uri */
                                backgroundVideoUrl: string | null;
                                thumbnailPlaceholder: string | null;
                                isIllust: boolean;
                                displayName: string | null;
                                authors: {
                                    key: string;
                                    displayName: string | null;
                                    role: string;
                                    authorUrl: string | null;
                                    handle: string | null;
                                    twitter: string | null;
                                    instagram: string | null;
                                }[];
                            } | null;
                            isRival: boolean;
                            isReverseRival: boolean;
                            ojAccounts: {
                                ojId: string;
                                ojName: string;
                                handle: string;
                                /** Format: uri */
                                profileUrl: string | null;
                                /** Format: uri */
                                logoUrl: string | null;
                                /** Format: uri */
                                logoDarkUrl: string | null;
                                verified: boolean;
                            }[];
                            linkedAccounts: {
                                /** @enum {string} */
                                provider: "discord" | "icpc";
                                name: string;
                                /** Format: uri */
                                url: string;
                            }[];
                            affiliations: {
                                id: number;
                                affiliationId: number;
                                name: string;
                                /** @enum {string} */
                                type: "undefined" | "university" | "high_school" | "middle_school" | "elementary_school" | "company" | "community";
                                logoThumbnailUrl: string | null;
                                color: string | null;
                            }[];
                            class: number;
                            classPlus: boolean;
                            badge: {
                                key: string;
                                name: string;
                                imageUrl: string;
                            } | null;
                            ratingByProblemsSum: number;
                            ratingByClass: number;
                            ratingBySolvedCount: number;
                            ratingProblemsCutoff: number;
                            ratingProblemsHistogram: number[];
                            bans: {
                                /** @enum {string} */
                                banType: "rating" | "vote";
                                /** @enum {string|null} */
                                banReason: "vote_troll_level" | "vote_hate_speech" | "vote_disparagement" | "vote_profanity" | "vote_multi_account" | "vote_repeat_offence" | "rating_copied_code" | "other" | "rating_auto_pace" | "vote_automated" | "vote_comment_strikes" | "vote_mark_abuse" | null;
                                reason: string;
                                until: string;
                            }[];
                            tagRatings: {
                                key: string;
                                rating: number;
                                solvedCount: number;
                                ratingByProblemsSum: number;
                                ratingBySolvedCount: number;
                                ratingProblemsCutoff: number;
                            }[];
                            metadata: {
                                countryCode: string | null;
                                pronouns: string | null;
                                name: string | null;
                                nameNative: string | null;
                                birthday: {
                                    year: number | null;
                                    month: number | null;
                                    day: number | null;
                                } | null;
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/users/{handle}/tags/{key}/histogram": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: never;
                header?: never;
                path: {
                    handle: string;
                    key: string;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            key: string;
                            histogram: number[];
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/problems/{problemId}/votes/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    sub?: string;
                };
                header?: never;
                path: {
                    problemId: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                votedAt: string;
                                level: number | null;
                                weight: number;
                                invalidated: boolean;
                                notInCalculation: boolean;
                                banned: boolean;
                                cutoff: boolean;
                            }[];
                            tagDistribution: {
                                tag: {
                                    id: number;
                                    key: string;
                                    isMeta: boolean;
                                };
                                count: number;
                                denominator: number;
                            }[];
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/problems/{problemId}/votes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    sub?: string;
                    page?: number;
                    sort?: "recent" | "level" | "weight";
                };
                header?: never;
                path: {
                    problemId: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                id: number;
                                user: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                } | null;
                                votedAt: string;
                                level: number | null;
                                weight: number;
                                invalidated: boolean;
                                notInCalculation: boolean;
                                banned: boolean;
                                superseded: boolean;
                                cutoff: boolean;
                                comment: string | null;
                                commentLanguage: string | null;
                                emoticonId: string | null;
                                emoticon: {
                                    key: string;
                                    url: string;
                                } | null;
                                source: string;
                                tags: {
                                    tag: {
                                        id: number;
                                        key: string;
                                        isMeta: boolean;
                                    } | null;
                                    legacyKey: string | null;
                                }[];
                                isStandard: boolean;
                                marks: {
                                    score: number;
                                    counts: {
                                        helpful: number;
                                        unhelpful: number;
                                    } | null;
                                    /** @enum {string|null} */
                                    mine: "helpful" | "unhelpful" | null;
                                    own: boolean;
                                } | null;
                            }[];
                            total: number;
                            page: number;
                            pageSize: number;
                            /** @enum {string} */
                            sort: "recent" | "level" | "weight";
                            /** @enum {string|null} */
                            markRefusal: "UNAUTHENTICATED" | "REPUTATION_TOO_LOW" | "TIER_TOO_LOW" | "ACCOUNT_TOO_NEW" | "NOT_SOLVED" | "BANNED" | null;
                            unhelpfulLocked: boolean;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/problems/{problemId}/votes/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    sub?: string;
                };
                header?: never;
                path: {
                    problemId: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            vote: {
                                id: number;
                                user: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                } | null;
                                votedAt: string;
                                level: number | null;
                                weight: number;
                                invalidated: boolean;
                                notInCalculation: boolean;
                                banned: boolean;
                                superseded: boolean;
                                cutoff: boolean;
                                comment: string | null;
                                commentLanguage: string | null;
                                emoticonId: string | null;
                                emoticon: {
                                    key: string;
                                    url: string;
                                } | null;
                                source: string;
                                tags: {
                                    tag: {
                                        id: number;
                                        key: string;
                                        isMeta: boolean;
                                    } | null;
                                    legacyKey: string | null;
                                }[];
                                isStandard: boolean;
                                marks: {
                                    score: number;
                                    counts: {
                                        helpful: number;
                                        unhelpful: number;
                                    } | null;
                                    /** @enum {string|null} */
                                    mine: "helpful" | "unhelpful" | null;
                                    own: boolean;
                                } | null;
                            } | null;
                        };
                    };
                };
                401: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                403: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v4/problems/{problemId}/reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: {
            parameters: {
                query?: {
                    sub?: string;
                    page?: number;
                };
                header?: never;
                path: {
                    problemId: number;
                };
                cookie?: never;
            };
            requestBody?: never;
            responses: {
                200: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            items: {
                                id: number;
                                user: {
                                    id: number;
                                    handle: string;
                                    tier: number | null;
                                    /** Format: uri */
                                    profileImageUrl: string | null;
                                } | null;
                                reason: {
                                    /** @enum {string} */
                                    type: "same-problem";
                                    problemIds: number[];
                                } | {
                                    /** @enum {string} */
                                    type: "issue";
                                    /** Format: uri */
                                    url: string;
                                } | {
                                    /** @enum {string} */
                                    type: "issue-resolved";
                                    problemReportId: number;
                                };
                                sameProblems: {
                                    problemId: number;
                                    subId: string;
                                    judgeIds: {
                                        ojId: string;
                                        problemId: string;
                                        subId: string;
                                        solverCount: number | null;
                                    }[];
                                    level: number;
                                    effectiveVoteCount: number;
                                    givesNoRating: boolean;
                                    isStandard: boolean;
                                    /** @enum {string|null} */
                                    userStatus: "solved" | "partial" | "tried" | null;
                                }[];
                                comment: string;
                                /** @enum {string} */
                                status: "pending" | "accepted" | "rejected" | "resolved";
                                statusChange: {
                                    by: {
                                        id: number;
                                        handle: string;
                                        tier: number | null;
                                        /** Format: uri */
                                        profileImageUrl: string | null;
                                    } | null;
                                    at: string;
                                    comment: string | null;
                                } | null;
                                createdAt: string;
                            }[];
                            total: number;
                            page: number;
                            pageSize: number;
                        };
                    };
                };
                404: {
                    headers: {
                        [name: string]: unknown;
                    };
                    content: {
                        "application/json": {
                            error: {
                                code: string;
                                message: string;
                                details?: {
                                    [key: string]: string | number | boolean;
                                };
                            };
                        };
                    };
                };
            };
        };
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        HelpTreeNode: {
            path: string;
            title: string;
            hasPage: boolean;
            children: components["schemas"]["HelpTreeNode"][];
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export type operations = Record<string, never>;
