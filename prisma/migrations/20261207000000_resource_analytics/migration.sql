-- CreateTable
CREATE TABLE "ResourceAnalyticsSummary" (
    "id" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "resourceKind" TEXT NOT NULL DEFAULT 'ACADEMIC_RESOURCE',
    "academicResourceId" TEXT,
    "externalResourceId" TEXT,
    "videoLectureId" TEXT,
    "openCount" INTEGER NOT NULL DEFAULT 0,
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ResourceAnalyticsSummary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResourceAnalyticsEvent" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "resourceId" TEXT NOT NULL,
    "resourceKind" TEXT NOT NULL DEFAULT 'ACADEMIC_RESOURCE',
    "academicResourceId" TEXT,
    "externalResourceId" TEXT,
    "videoLectureId" TEXT,
    "actionType" TEXT NOT NULL,
    "measurementType" TEXT NOT NULL DEFAULT 'FIRST_PARTY',
    "visitorKey" TEXT NOT NULL,
    "identityType" TEXT NOT NULL DEFAULT 'GUEST',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ResourceAnalyticsEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteVisitEvent" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "visitorKey" TEXT NOT NULL,
    "identityType" TEXT NOT NULL DEFAULT 'GUEST',
    "path" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SiteVisitEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnalyticsVisitorLink" (
    "id" TEXT NOT NULL,
    "guestKey" TEXT NOT NULL,
    "accountKey" TEXT NOT NULL,
    "linkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnalyticsVisitorLink_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ResourceAnalyticsSummary_resourceId_key" ON "ResourceAnalyticsSummary"("resourceId");

-- CreateIndex
CREATE UNIQUE INDEX "ResourceAnalyticsSummary_academicResourceId_key" ON "ResourceAnalyticsSummary"("academicResourceId");

-- CreateIndex
CREATE UNIQUE INDEX "ResourceAnalyticsSummary_externalResourceId_key" ON "ResourceAnalyticsSummary"("externalResourceId");

-- CreateIndex
CREATE UNIQUE INDEX "ResourceAnalyticsSummary_videoLectureId_key" ON "ResourceAnalyticsSummary"("videoLectureId");

-- CreateIndex
CREATE INDEX "ResourceAnalyticsSummary_resourceKind_idx" ON "ResourceAnalyticsSummary"("resourceKind");

-- CreateIndex
CREATE UNIQUE INDEX "ResourceAnalyticsEvent_eventId_key" ON "ResourceAnalyticsEvent"("eventId");

-- CreateIndex
CREATE INDEX "ResourceAnalyticsEvent_resourceId_createdAt_idx" ON "ResourceAnalyticsEvent"("resourceId", "createdAt");

-- CreateIndex
CREATE INDEX "ResourceAnalyticsEvent_createdAt_actionType_idx" ON "ResourceAnalyticsEvent"("createdAt", "actionType");

-- CreateIndex
CREATE INDEX "ResourceAnalyticsEvent_visitorKey_createdAt_idx" ON "ResourceAnalyticsEvent"("visitorKey", "createdAt");

-- CreateIndex
CREATE INDEX "ResourceAnalyticsEvent_resourceId_visitorKey_createdAt_idx" ON "ResourceAnalyticsEvent"("resourceId", "visitorKey", "createdAt");

-- CreateIndex
CREATE INDEX "ResourceAnalyticsEvent_academicResourceId_idx" ON "ResourceAnalyticsEvent"("academicResourceId");

-- CreateIndex
CREATE INDEX "ResourceAnalyticsEvent_externalResourceId_idx" ON "ResourceAnalyticsEvent"("externalResourceId");

-- CreateIndex
CREATE INDEX "ResourceAnalyticsEvent_videoLectureId_idx" ON "ResourceAnalyticsEvent"("videoLectureId");

-- CreateIndex
CREATE UNIQUE INDEX "SiteVisitEvent_eventId_key" ON "SiteVisitEvent"("eventId");

-- CreateIndex
CREATE INDEX "SiteVisitEvent_createdAt_idx" ON "SiteVisitEvent"("createdAt");

-- CreateIndex
CREATE INDEX "SiteVisitEvent_visitorKey_createdAt_idx" ON "SiteVisitEvent"("visitorKey", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AnalyticsVisitorLink_guestKey_key" ON "AnalyticsVisitorLink"("guestKey");

-- CreateIndex
CREATE INDEX "AnalyticsVisitorLink_accountKey_idx" ON "AnalyticsVisitorLink"("accountKey");

-- AddForeignKey
ALTER TABLE "ResourceAnalyticsSummary" ADD CONSTRAINT "ResourceAnalyticsSummary_academicResourceId_fkey" FOREIGN KEY ("academicResourceId") REFERENCES "AcademicResource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceAnalyticsSummary" ADD CONSTRAINT "ResourceAnalyticsSummary_externalResourceId_fkey" FOREIGN KEY ("externalResourceId") REFERENCES "ExternalResource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceAnalyticsSummary" ADD CONSTRAINT "ResourceAnalyticsSummary_videoLectureId_fkey" FOREIGN KEY ("videoLectureId") REFERENCES "VideoLecture"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceAnalyticsEvent" ADD CONSTRAINT "ResourceAnalyticsEvent_academicResourceId_fkey" FOREIGN KEY ("academicResourceId") REFERENCES "AcademicResource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceAnalyticsEvent" ADD CONSTRAINT "ResourceAnalyticsEvent_externalResourceId_fkey" FOREIGN KEY ("externalResourceId") REFERENCES "ExternalResource"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResourceAnalyticsEvent" ADD CONSTRAINT "ResourceAnalyticsEvent_videoLectureId_fkey" FOREIGN KEY ("videoLectureId") REFERENCES "VideoLecture"("id") ON DELETE CASCADE ON UPDATE CASCADE;

