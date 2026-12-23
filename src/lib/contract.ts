// Généré par `npm run contract` depuis l'OpenAPI admin du BFF (v0). Ne pas éditer.

export interface paths {
    "/api/questions/{questionId}/resubmission": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["resubmit"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/questions/{questionId}/reports/closure": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["closeReports"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/questions/{questionId}/rejection": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["reject"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/questions/{questionId}/reinstatement": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["reinstate"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/questions/{questionId}/image": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["image"];
        post?: never;
        delete: operations["clearImage"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/questions/{questionId}/correct-answer": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["correctAnswer"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/questions/{questionId}/contents/{language}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["content"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/questions/{questionId}/archive": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["archive"];
        post?: never;
        delete: operations["restore"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/questions/{questionId}/approval": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["approve"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/users/{userId}/suspension": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["suspend"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/users/{userId}/reinstatement": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["reinstate_1"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/users/{userId}/premium": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["grantPremium"];
        post?: never;
        delete: operations["revokePremium"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/user-report-threads/{threadId}/reports/{reportId}/resolution": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["resolveReport"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/topics/{topicId}/official": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["official"];
        post?: never;
        delete: operations["unofficial"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/topics/{topicId}/closure": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["close"];
        post?: never;
        delete: operations["reopen"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/questions/{questionId}/suspension": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put: operations["suspend_1"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/topics/{topicId}/questions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/questions/{questionId}/reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["report"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["upload"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/media/purge-orphans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["purgeOrphans"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/content-notices/{id}/decision": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["decide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["users"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/users/{userId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["dossier"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/user-reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reports"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/user-reports/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["stats"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/topics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["topics"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/questions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["questions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/questions/{questionId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["dossier_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/question-reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["reports_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/question-reports/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["stats_1"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/media/usage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["usage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/media/stats": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["stats_2"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/media/orphans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["orphans"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/media/objects": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["objects"];
        put?: never;
        post?: never;
        delete: operations["deleteObject"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/content-notices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/content-notices/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/questions/{questionId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["delete"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/admin/media/assets/{mediaId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete: operations["deleteAsset"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        CloseOpenQuestionReportsRequest: {
            /** @enum {string} */
            outcome: "RESOLVED" | "DISMISSED";
            note: string | null;
        };
        RejectQuestionRequest: {
            reason: string;
        };
        ReinstateQuestionRequest: {
            note: string | null;
        };
        UpdateQuestionImageRequest: {
            url: string;
        };
        UpdateQuestionCorrectAnswerRequest: {
            /** @enum {string} */
            correctAnswer: "A" | "B" | "C" | "D";
        };
        UpdateQuestionContentRequest: {
            text: string;
            answers: {
                A?: string;
                B?: string;
                C?: string;
                D?: string;
            };
            imageAlt: string | null;
        };
        ArchiveQuestionRequest: {
            note: string | null;
        };
        SuspendUserRequest: {
            /** @enum {string} */
            reason: "HARASSMENT" | "HATE_SPEECH" | "THREATS" | "IMPERSONATION" | "PRIVACY_VIOLATION" | "INAPPROPRIATE_CONTENT" | "SPAM" | "COPYRIGHT" | "CHEATING" | "EXPLOIT_ABUSE" | "MULTIPLE_ACCOUNTS" | "TERMS_VIOLATION" | "MINOR_SAFETY" | "FRAUD" | "OTHER";
            note: string | null;
            /** Format: int32 */
            durationHours: number | null;
        };
        ReinstateUserRequest: {
            note: string | null;
        };
        GrantPremiumRequest: {
            /** Format: int32 */
            durationDays: number | null;
        };
        ResolveUserReportRequest: {
            /** @enum {string} */
            resolution: "RESOLVED" | "DISMISSED";
            note: string | null;
        };
        CloseTopicRequest: {
            reason: string;
        };
        SuspendQuestionRequest: {
            note: string | null;
        };
        CreateQuestionRequest: {
            contents: {
                fr?: components["schemas"]["QuestionContentInput"];
                en?: components["schemas"]["QuestionContentInput"];
            };
            /** @enum {string} */
            correctAnswer: "A" | "B" | "C" | "D";
            imageUrl: string | null;
        };
        QuestionContentInput: {
            text: string;
            answers: {
                A?: string;
                B?: string;
                C?: string;
                D?: string;
            };
            imageAlt: string | null;
        };
        QuestionCreated: {
            questionId: string;
        };
        ReportQuestionRequest: {
            gameId: string;
            reasons: ("QUESTION" | "IMAGE" | "ANSWERS" | "COPYRIGHT")[];
            comment: string | null;
            /** @enum {string} */
            language: "fr" | "en";
        };
        UploadedMedia: {
            /** Format: uuid */
            id: string;
            url: string;
            contentType: string;
            /** Format: int64 */
            sizeBytes: number;
            /** Format: int32 */
            width: number;
            /** Format: int32 */
            height: number;
        };
        AdminMediaPurge: {
            /** Format: int32 */
            deletedObjects: number;
            /** Format: int32 */
            deletedAssets: number;
            /** Format: int32 */
            skippedReferenced: number;
        };
        DecideContentNoticeRequest: {
            /** @enum {string} */
            decision: "IMAGE_REMOVED" | "QUESTION_REMOVED" | "TOPIC_CLOSED" | "REJECTED";
            reason: string;
        };
        ContentNoticeEntry: {
            /** Format: uuid */
            id: string;
            /** @enum {string} */
            status: "RECEIVED" | "ACTIONED" | "REJECTED";
            notifierName: string;
            notifierEmail: string;
            /** @enum {string} */
            notifierQuality: "RIGHTS_HOLDER" | "REPRESENTATIVE" | "THIRD_PARTY";
            contentUrl: string;
            /** @enum {string} */
            category: "COPYRIGHT" | "IMAGE_RIGHTS" | "IMPERSONATION" | "OTHER_ILLEGAL";
            description: string;
            rightsEvidence: string | null;
            goodFaith: boolean;
            reporterUserId: string | null;
            /** Format: date-time */
            receivedAt: string;
            /** Format: date-time */
            decidedAt: string | null;
            decidedBy: string | null;
            /** @enum {string|null} */
            decision: "IMAGE_REMOVED" | "QUESTION_REMOVED" | "TOPIC_CLOSED" | "REJECTED" | null;
            decisionReason: string | null;
        };
        AdminUser: {
            userId: string;
            email: string;
            /** @enum {string} */
            status: "ACTIVE" | "SUSPENDED" | "DELETED";
            /** Format: date-time */
            suspendedUntil: string | null;
            /** Format: date-time */
            createdAt: string;
            protectedAccount: boolean;
            /** Format: int32 */
            openReports: number;
            /** Format: int32 */
            totalReports: number;
            /** Format: date-time */
            lastReportedAt: string | null;
        };
        AdminUserRow: {
            account: components["schemas"]["AdminUser"];
            player: components["schemas"]["PlayerCard"] | null;
        };
        PlayerAvatar: {
            /** @enum {string} */
            style: "BASE" | "MICAH" | "LORELEI" | "NOTIONISTS";
            traits: {
                [key: string]: string;
            };
        };
        PlayerCard: {
            playerId: string;
            pseudonym: string;
            avatar: components["schemas"]["PlayerAvatar"] | null;
            premium: boolean;
            suspended: boolean;
        };
        SearchResponseAdminUserRow: {
            content: components["schemas"]["AdminUserRow"][];
            /** Format: int32 */
            pageNumber: number;
            /** Format: int32 */
            pageSize: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
            sorts: components["schemas"]["SortResponse"][];
            first: boolean;
            last: boolean;
            empty: boolean;
        };
        SortResponse: {
            property: string;
            /** @enum {string} */
            direction: "ASC" | "DESC";
        };
        AdminProfileItem: {
            player: components["schemas"]["PlayerCard"];
            bio: string | null;
            country: string | null;
            bannerUrl: string | null;
        };
        AdminUserDossier: {
            account: components["schemas"]["AdminUser"];
            currentSuspension: components["schemas"]["UserSuspension"] | null;
            currentPremium: components["schemas"]["UserPremium"] | null;
            premium: boolean;
            profile: components["schemas"]["AdminProfileItem"] | null;
            suspensions: components["schemas"]["UserSuspension"][];
            premiums: components["schemas"]["UserPremium"][];
            reports: components["schemas"]["AdminUserReportItem"][];
        };
        AdminUserReportItem: {
            report: components["schemas"]["UserReport"];
            reporter: components["schemas"]["PlayerCard"] | null;
        };
        UserPremium: {
            premiumId: string;
            /** @enum {string} */
            source: "MANUAL" | "APP_STORE" | "PLAY" | "WEB";
            /** Format: date-time */
            premiumUntil: string | null;
            grantedBy: string;
            /** Format: date-time */
            grantedAt: string;
            /** Format: date-time */
            revokedAt: string | null;
            revokedBy: string | null;
            revocationNote: string | null;
        };
        UserReport: {
            reportId: string;
            threadId: string;
            targetUserId: string;
            reporterId: string;
            reasons: ("HARASSMENT" | "HATE_SPEECH" | "INAPPROPRIATE_CONTENT" | "CHEATING" | "SPAM" | "OTHER")[];
            comment: string | null;
            /** @enum {string} */
            context: "PROFILE" | "GAME";
            gameId: string | null;
            snapshot: string;
            /** @enum {string} */
            status: "OPEN" | "RESOLVED" | "DISMISSED";
            /** Format: date-time */
            createdAt: string;
            reviewedBy: string | null;
            /** Format: date-time */
            reviewedAt: string | null;
            resolutionNote: string | null;
        };
        UserSuspension: {
            suspensionId: string;
            /** @enum {string} */
            reason: "HARASSMENT" | "HATE_SPEECH" | "THREATS" | "IMPERSONATION" | "PRIVACY_VIOLATION" | "INAPPROPRIATE_CONTENT" | "SPAM" | "COPYRIGHT" | "CHEATING" | "EXPLOIT_ABUSE" | "MULTIPLE_ACCOUNTS" | "TERMS_VIOLATION" | "MINOR_SAFETY" | "FRAUD" | "OTHER";
            note: string | null;
            suspendedBy: string;
            /** Format: date-time */
            suspendedAt: string;
            /** Format: date-time */
            suspendedUntil: string | null;
            /** Format: date-time */
            reinstatedAt: string | null;
            reinstatedBy: string | null;
            /** @enum {string|null} */
            reinstatementReason: "MANUAL" | "EXPIRED" | null;
            reinstatementNote: string | null;
        };
        UserReportStats: {
            /** Format: int64 */
            openReports: number;
            /** Format: int64 */
            reportedUsers: number;
            /** Format: int64 */
            suspendedUsers: number;
        };
        StaffTopicOption: {
            topicId: string;
            names: {
                fr?: string;
                en?: string;
            };
            /** @enum {string} */
            status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
            /** Format: int32 */
            approvedQuestions: number;
            official: boolean;
            closed: boolean;
        };
        AdminQuestionRow: {
            question: components["schemas"]["EditorQuestion"];
            topicName: string | null;
        };
        EditorQuestion: {
            questionId: string;
            topicId: string;
            contents: {
                fr?: components["schemas"]["QuestionContent"];
                en?: components["schemas"]["QuestionContent"];
            };
            /** @enum {string} */
            correctAnswer: "A" | "B" | "C" | "D";
            imageUrl: string | null;
            /** @enum {string} */
            status: "PENDING" | "APPROVED" | "SUSPENDED" | "ARCHIVED" | "REJECTED";
            /** @enum {string|null} */
            difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT" | null;
            suspended: boolean;
            /** @enum {string|null} */
            suspensionReason: "AUTO_REPORT_THRESHOLD" | "MANUAL" | null;
            suspensionNote: string | null;
            /** Format: date-time */
            suspendedAt: string | null;
            /** Format: date-time */
            reinstatedAt: string | null;
            archived: boolean;
            archiveNote: string | null;
            /** Format: date-time */
            archivedAt: string | null;
            /** Format: date-time */
            restoredAt: string | null;
            /** Format: int32 */
            openReportCount: number;
            /** Format: int32 */
            totalReportCount: number;
            /** Format: date-time */
            lastReportedAt: string | null;
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            updatedAt: string;
            creatorId: string;
            rejectionReason: string | null;
        };
        QuestionContent: {
            /** @enum {string} */
            language: "fr" | "en";
            text: string;
            answers: {
                A?: string;
                B?: string;
                C?: string;
                D?: string;
            };
            imageAlt: string | null;
        };
        SearchResponseAdminQuestionRow: {
            content: components["schemas"]["AdminQuestionRow"][];
            /** Format: int32 */
            pageNumber: number;
            /** Format: int32 */
            pageSize: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
            sorts: components["schemas"]["SortResponse"][];
            first: boolean;
            last: boolean;
            empty: boolean;
        };
        AdminQuestionDossier: {
            question: components["schemas"]["AdminQuestionRow"];
            reports: components["schemas"]["AdminQuestionReportItem"][];
        };
        AdminQuestionReportItem: {
            report: components["schemas"]["StaffQuestionReport"];
            reporter: components["schemas"]["PlayerCard"] | null;
        };
        QuestionReportSnapshot: {
            contents: {
                fr?: components["schemas"]["QuestionContent"];
                en?: components["schemas"]["QuestionContent"];
            };
            /** @enum {string} */
            correctAnswer: "A" | "B" | "C" | "D";
            imageUrl: string | null;
        };
        StaffQuestionReport: {
            reporterId: string;
            reviewedBy: string | null;
            report: components["schemas"]["TeamQuestionReport"];
        };
        TeamQuestionReport: {
            reportId: string;
            reasons: ("QUESTION" | "IMAGE" | "ANSWERS" | "COPYRIGHT")[];
            comment: string | null;
            /** @enum {string} */
            language: "fr" | "en";
            snapshot: components["schemas"]["QuestionReportSnapshot"];
            /** @enum {string} */
            status: "OPEN" | "RESOLVED" | "DISMISSED";
            /** Format: date-time */
            createdAt: string;
            /** Format: date-time */
            reviewedAt: string | null;
            resolutionNote: string | null;
        };
        QuestionReportStats: {
            /** Format: int64 */
            openReports: number;
            /** Format: int64 */
            reportedQuestions: number;
            /** Format: int64 */
            suspendedQuestions: number;
            /** Format: int64 */
            archivedQuestions: number;
        };
        AdminMediaUsage: {
            uploadedBy: string;
            /** Format: int64 */
            assetCount: number;
            /** Format: int64 */
            bytes: number;
        };
        AdminMediaUsagePage: {
            content: components["schemas"]["AdminMediaUsage"][];
            /** Format: int32 */
            page: number;
            /** Format: int32 */
            size: number;
            /** Format: int64 */
            totalElements: number;
            /** Format: int32 */
            totalPages: number;
            first: boolean;
            last: boolean;
        };
        AdminMediaStats: {
            buckets: components["schemas"]["AdminMediaStatsBucketStats"][];
            assets: components["schemas"]["AdminMediaStatsAssetStats"];
            /** Format: int64 */
            orphanObjectCount: number;
            /** Format: int64 */
            orphanObjectBytes: number;
            /** Format: int64 */
            danglingAssetCount: number;
            truncated: boolean;
        };
        AdminMediaStatsAssetStats: {
            /** Format: int64 */
            count: number;
            /** Format: int64 */
            bytes: number;
            /** Format: int64 */
            owners: number;
        };
        AdminMediaStatsBucketStats: {
            origin: string;
            /** Format: int64 */
            count: number;
            /** Format: int64 */
            bytes: number;
        };
        AdminMediaAsset: {
            /** Format: uuid */
            id: string;
            objectKey: string;
            url: string;
            uploadedBy: string;
            /** Format: int64 */
            sizeBytes: number;
            /** Format: date-time */
            createdAt: string;
        };
        AdminMediaObject: {
            key: string;
            origin: string;
            url: string;
            /** Format: int64 */
            sizeBytes: number;
            /** Format: date-time */
            lastModified: string;
            /** Format: int32 */
            assetCount: number;
            uploaders: string[];
            /** Format: int64 */
            referenceCount: number | null;
        };
        AdminMediaOrphans: {
            objects: components["schemas"]["AdminMediaObject"][];
            assets: components["schemas"]["AdminMediaAsset"][];
        };
        AdminMediaObjects: {
            objects: components["schemas"]["AdminMediaObject"][];
            nextCursor: string | null;
        };
        ContentNoticeSummary: {
            /** Format: int64 */
            received: number;
        };
        AdminMediaDeleteResult: {
            /** Format: int32 */
            deletedObjects: number;
            /** Format: int32 */
            deletedAssets: number;
        };
        ExceptionResponse: {
            type?: string;
            /** @enum {string} */
            category?: "TECHNICAL" | "PERMISSION" | "VALIDATION" | "BUSINESS_AGGREGATE" | "BUSINESS_INVALID_COMMAND" | "BUSINESS_RESOURCE_MISSING" | "BUSINESS_CONFLICT" | "BUSINESS_QUOTA_EXCEEDED";
            title?: string;
            detail?: string;
            context?: {
                [key: string]: unknown;
            };
            /** Format: date-time */
            timestamp?: string;
            /** Format: int32 */
            status?: number;
            path?: string;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    resubmit: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    closeReports: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CloseOpenQuestionReportsRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    reject: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RejectQuestionRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    reinstate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReinstateQuestionRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    image: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateQuestionImageRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    clearImage: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    correctAnswer: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateQuestionCorrectAnswerRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    content: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
                language: "fr" | "en";
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateQuestionContentRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    archive: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ArchiveQuestionRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    restore: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    approve: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    suspend: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SuspendUserRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    reinstate_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReinstateUserRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    grantPremium: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["GrantPremiumRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    revokePremium: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    resolveReport: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                threadId: string;
                reportId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ResolveUserReportRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    official: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                topicId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    unofficial: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                topicId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    close: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                topicId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CloseTopicRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    reopen: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                topicId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    suspend_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SuspendQuestionRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    create: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                topicId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateQuestionRequest"];
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["QuestionCreated"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    report: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReportQuestionRequest"];
            };
        };
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    upload: {
        parameters: {
            query?: {
                rightsDeclared?: boolean;
                termsVersion?: string;
                sourceNote?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    file: string;
                };
            };
        };
        responses: {
            /** @description Created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UploadedMedia"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    purgeOrphans: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminMediaPurge"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    decide: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DecideContentNoticeRequest"];
            };
        };
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContentNoticeEntry"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    users: {
        parameters: {
            query?: {
                q?: string;
                status?: "ACTIVE" | "SUSPENDED" | "DELETED";
                reportedOnly?: boolean;
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SearchResponseAdminUserRow"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    dossier: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                userId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminUserDossier"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    reports: {
        parameters: {
            query?: {
                queue?: "OPEN" | "ALL";
                suspendedOnly?: boolean;
                sort?: "RECENT_REPORT" | "MOST_REPORTS";
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SearchResponseAdminUserRow"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    stats: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UserReportStats"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    topics: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StaffTopicOption"][];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    questions: {
        parameters: {
            query?: {
                q?: string;
                topicId?: string;
                status?: "PENDING" | "APPROVED" | "SUSPENDED" | "ARCHIVED" | "REJECTED";
                difficulty?: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
                reportedOnly?: boolean;
                sort?: "RECENT_UPDATED" | "RECENT_CREATED";
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SearchResponseAdminQuestionRow"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    dossier_1: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminQuestionDossier"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    reports_1: {
        parameters: {
            query?: {
                queue?: "OPEN" | "ALL";
                topicId?: string;
                suspendedOnly?: boolean;
                sort?: "RECENT_REPORT" | "MOST_REPORTS";
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SearchResponseAdminQuestionRow"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    stats_1: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["QuestionReportStats"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    usage: {
        parameters: {
            query?: {
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminMediaUsagePage"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    stats_2: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminMediaStats"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    orphans: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminMediaOrphans"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    objects: {
        parameters: {
            query?: {
                origin?: "UPLOAD" | "SEED";
                q?: string;
                cursor?: string;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminMediaObjects"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    deleteObject: {
        parameters: {
            query: {
                key: string;
                force?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminMediaDeleteResult"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    list: {
        parameters: {
            query?: {
                status?: "RECEIVED" | "ACTIONED" | "REJECTED";
                page?: number;
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContentNoticeEntry"][];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    summary: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ContentNoticeSummary"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    delete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                questionId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description No Content */
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
    deleteAsset: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                mediaId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description OK */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AdminMediaDeleteResult"];
                };
            };
            /** @description Problème RFC 7807 */
            default: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/problem+json": components["schemas"]["ExceptionResponse"];
                };
            };
        };
    };
}
