import { randomUUID } from "crypto";
import { PrismaClient } from "@prisma/client";
import { db } from "@/lib/db";
import {
  AuthSession,
  hashAccountKey,
  hashVisitorToken,
} from "@/lib/access";
import { activeSubject, publicResource } from "@/lib/resource-policy";

export type AnalyticsRange = "7d" | "30d" | "all";
export type AnalyticsActionType = "OPEN" | "DOWNLOAD";
export type AnalyticsIdentityType = "GUEST" | "ACCOUNT";
export type AnalyticsMeasurementType = "FIRST_PARTY" | "EXTERNAL_OUTBOUND";
export type AnalyticsSortField = "name" | "category" | "opens" | "downloads" | "uniqueUsers";
export type AnalyticsSortDir = "asc" | "desc";

export interface PublicResourceCounts {
  opens: number;
  downloads: number;
}

export interface AdminResourceAnalyticsRow {
  resourceId: string;
  resourceKind: "ACADEMIC_RESOURCE" | "EXTERNAL_RESOURCE" | "VIDEO_LECTURE";
  resourceName: string;
  category: string;
  subjectCode: string | null;
  subjectName: string | null;
  opens: number;
  downloads: number;
  uniqueUsers: number;
  allTimeOpens: number;
  allTimeDownloads: number;
  measurementType: AnalyticsMeasurementType;
  isPublic: boolean;
}

export interface AdminAnalyticsResponse {
  range: AnalyticsRange;
  timezone: "Asia/Kolkata";
  rangeStartIso: string | null;
  rangeStartIstLabel: string | null;
  totals: {
    totalOpens: number;
    totalDownloads: number;
    uniqueWebsiteVisitors: number;
    uniqueResourceUsers: number;
    guestVisitorEstimates: number;
    authenticatedWebsiteVisitors: number;
    guestResourceUserEstimates: number;
    authenticatedResourceUsers: number;
  };
  privacyNotice: string;
  resources: AdminResourceAnalyticsRow[];
}

export interface ResolvedPublicResource {
  resourceId: string;
  resourceKind: "ACADEMIC_RESOURCE" | "EXTERNAL_RESOURCE" | "VIDEO_LECTURE";
  academicResourceId: string | null;
  externalResourceId: string | null;
  videoLectureId: string | null;
  measurementType: AnalyticsMeasurementType;
}

const IST_OFFSET_MS = 330 * 60 * 1000;
const UUID_V4_OR_TOKEN_RE = /^[a-zA-Z0-9_-]{16,128}$/;

export function getIstDateRangeBounds(
  range: AnalyticsRange,
  now = new Date()
): { start: Date | null; end: Date; startLabelIst: string | null } {
  if (range === "all") {
    return { start: null, end: now, startLabelIst: null };
  }

  const days = range === "7d" ? 7 : 30;
  const istNow = new Date(now.getTime() + IST_OFFSET_MS);
  const startIstWall = Date.UTC(
    istNow.getUTCFullYear(),
    istNow.getUTCMonth(),
    istNow.getUTCDate() - (days - 1),
    0,
    0,
    0,
    0
  );
  const start = new Date(startIstWall - IST_OFFSET_MS);
  const startDate = new Date(startIstWall);
  const startLabelIst = `${startDate.getUTCFullYear()}-${String(
    startDate.getUTCMonth() + 1
  ).padStart(2, "0")}-${String(startDate.getUTCDate()).padStart(2, "0")} 00:00 IST`;

  return { start, end: now, startLabelIst };
}

function isUniqueConstraintError(err: unknown): {
  unique: boolean;
  targets: string[];
} {
  if (!err || typeof err !== "object") {
    return { unique: false, targets: [] };
  }
  const maybePrismaErr = err as {
    code?: string;
    meta?: { target?: string[] | string };
  };
  if (maybePrismaErr.code !== "P2002") {
    return { unique: false, targets: [] };
  }
  const rawTarget = maybePrismaErr.meta?.target;
  const targets = Array.isArray(rawTarget)
    ? rawTarget.map(String)
    : typeof rawTarget === "string"
      ? [rawTarget]
      : [];
  return { unique: true, targets };
}

export function isValidVisitorCookieToken(token?: string | null): token is string {
  return typeof token === "string" && UUID_V4_OR_TOKEN_RE.test(token);
}

export async function linkGuestVisitorToAccount(
  rawVisitorToken: string,
  accountKey: string,
  prisma: PrismaClient = db
): Promise<boolean> {
  if (!isValidVisitorCookieToken(rawVisitorToken) || !accountKey) {
    return false;
  }
  const guestKey = hashVisitorToken(rawVisitorToken);
  const hashedAcct = hashAccountKey(accountKey);

  try {
    await prisma.$transaction(async (tx) => {
      await tx.analyticsVisitorLink.upsert({
        where: { guestKey },
        create: { guestKey, accountKey: hashedAcct },
        update: { accountKey: hashedAcct },
      });

      await tx.resourceAnalyticsEvent.updateMany({
        where: { visitorKey: guestKey },
        data: { visitorKey: hashedAcct, identityType: "ACCOUNT" },
      });

      await tx.siteVisitEvent.updateMany({
        where: { visitorKey: guestKey },
        data: { visitorKey: hashedAcct, identityType: "ACCOUNT" },
      });
    });
    return true;
  } catch {
    return false;
  }
}

export async function resolveVisitorForRequest(
  params: {
    session: AuthSession;
    rawVisitorCookie?: string | null;
  },
  prisma: PrismaClient = db
): Promise<{
  visitorKey: string;
  identityType: AnalyticsIdentityType;
  rawVisitorCookieToSet: string | null;
}> {
  const { session, rawVisitorCookie } = params;

  if (session.authenticated && session.accountKey) {
    const hashedAcct = hashAccountKey(session.accountKey);
    if (isValidVisitorCookieToken(rawVisitorCookie)) {
      await linkGuestVisitorToAccount(rawVisitorCookie, session.accountKey, prisma);
    }
    return {
      visitorKey: hashedAcct,
      identityType: "ACCOUNT",
      rawVisitorCookieToSet: null,
    };
  }

  const validExisting = isValidVisitorCookieToken(rawVisitorCookie) ? rawVisitorCookie : null;
  const rawToken = validExisting ?? randomUUID();
  const guestKey = hashVisitorToken(rawToken);

  if (validExisting) {
    try {
      const existingLink = await prisma.analyticsVisitorLink.findUnique({
        where: { guestKey },
        select: { accountKey: true },
      });
      if (existingLink?.accountKey) {
        return {
          visitorKey: existingLink.accountKey,
          identityType: "ACCOUNT",
          rawVisitorCookieToSet: null,
        };
      }
    } catch {
      // Fall back to guest key cleanly
    }
  }

  return {
    visitorKey: guestKey,
    identityType: "GUEST",
    rawVisitorCookieToSet: validExisting ? null : rawToken,
  };
}

export async function resolvePublicResource(
  resourceId: string,
  prisma: PrismaClient = db
): Promise<ResolvedPublicResource | null> {
  if (!resourceId || typeof resourceId !== "string" || resourceId.length > 128) {
    return null;
  }

  const academic = await prisma.academicResource.findFirst({
    where: { id: resourceId, ...publicResource },
    select: { id: true },
  });
  if (academic) {
    return {
      resourceId: academic.id,
      resourceKind: "ACADEMIC_RESOURCE",
      academicResourceId: academic.id,
      externalResourceId: null,
      videoLectureId: null,
      measurementType: "FIRST_PARTY",
    };
  }

  const external = await prisma.externalResource.findFirst({
    where: { id: resourceId, isVerified: true, subject: activeSubject },
    select: { id: true },
  });
  if (external) {
    return {
      resourceId: external.id,
      resourceKind: "EXTERNAL_RESOURCE",
      academicResourceId: null,
      externalResourceId: external.id,
      videoLectureId: null,
      measurementType: "EXTERNAL_OUTBOUND",
    };
  }

  const video = await prisma.videoLecture.findFirst({
    where: { id: resourceId, isVerified: true, subject: activeSubject },
    select: { id: true },
  });
  if (video) {
    return {
      resourceId: video.id,
      resourceKind: "VIDEO_LECTURE",
      academicResourceId: null,
      externalResourceId: null,
      videoLectureId: video.id,
      measurementType: "EXTERNAL_OUTBOUND",
    };
  }

  return null;
}

export async function recordResourceEvent(params: {
  resourceId: string;
  actionType: AnalyticsActionType;
  eventId: string;
  visitorKey: string;
  identityType: AnalyticsIdentityType;
  now?: Date;
  prisma?: PrismaClient;
}): Promise<{
  ok: boolean;
  deduplicated?: boolean;
  reason?: string;
  counts?: PublicResourceCounts;
}> {
  const prisma = params.prisma ?? db;
  const { resourceId, actionType, eventId, visitorKey, identityType, now } = params;

  if (!eventId || eventId.length < 8 || eventId.length > 128) {
    return { ok: false, reason: "INVALID_EVENT_ID" };
  }

  const resolved = await resolvePublicResource(resourceId, prisma);
  if (!resolved) {
    return { ok: false, reason: "RESOURCE_NOT_FOUND_OR_HIDDEN" };
  }

  if (
    resolved.measurementType === "EXTERNAL_OUTBOUND" &&
    actionType !== "OPEN"
  ) {
    return { ok: false, reason: "UNSUPPORTED_ACTION_FOR_EXTERNAL" };
  }

  const existing = await prisma.resourceAnalyticsEvent.findUnique({
    where: { eventId },
    select: { id: true },
  });
  if (existing) {
    const summary = await prisma.resourceAnalyticsSummary.findUnique({
      where: { resourceId },
      select: { openCount: true, downloadCount: true },
    });
    return {
      ok: true,
      deduplicated: true,
      counts: {
        opens: summary?.openCount ?? 0,
        downloads: summary?.downloadCount ?? 0,
      },
    };
  }

  const openInc = actionType === "OPEN" ? 1 : 0;
  const downloadInc = actionType === "DOWNLOAD" ? 1 : 0;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const counts = await prisma.$transaction(async (tx) => {
        await tx.resourceAnalyticsEvent.create({
          data: {
            eventId,
            resourceId: resolved.resourceId,
            resourceKind: resolved.resourceKind,
            academicResourceId: resolved.academicResourceId,
            externalResourceId: resolved.externalResourceId,
            videoLectureId: resolved.videoLectureId,
            actionType,
            measurementType: resolved.measurementType,
            visitorKey,
            identityType,
            ...(now ? { createdAt: now } : {}),
          },
        });

        const updated = await tx.resourceAnalyticsSummary.updateMany({
          where: { resourceId: resolved.resourceId },
          data: {
            openCount: { increment: openInc },
            downloadCount: { increment: downloadInc },
          },
        });

        if (updated.count === 0) {
          const createdSummary = await tx.resourceAnalyticsSummary.create({
            data: {
              resourceId: resolved.resourceId,
              resourceKind: resolved.resourceKind,
              academicResourceId: resolved.academicResourceId,
              externalResourceId: resolved.externalResourceId,
              videoLectureId: resolved.videoLectureId,
              openCount: openInc,
              downloadCount: downloadInc,
            },
            select: { openCount: true, downloadCount: true },
          });
          return {
            opens: createdSummary.openCount,
            downloads: createdSummary.downloadCount,
          };
        }

        const latestSummary = await tx.resourceAnalyticsSummary.findUnique({
          where: { resourceId: resolved.resourceId },
          select: { openCount: true, downloadCount: true },
        });
        return {
          opens: latestSummary?.openCount ?? openInc,
          downloads: latestSummary?.downloadCount ?? downloadInc,
        };
      }, { maxWait: 10000, timeout: 10000 });

      return { ok: true, deduplicated: false, counts };
    } catch (err) {
      const { unique, targets } = isUniqueConstraintError(err);
      if (!unique) {
        throw err;
      }

      const alreadyRecorded = await prisma.resourceAnalyticsEvent.findUnique({
        where: { eventId },
        select: { id: true },
      });
      if (alreadyRecorded || targets.some((t) => t.includes("eventId"))) {
        const summary = await prisma.resourceAnalyticsSummary.findUnique({
          where: { resourceId: resolved.resourceId },
          select: { openCount: true, downloadCount: true },
        });
        return {
          ok: true,
          deduplicated: true,
          counts: {
            opens: summary?.openCount ?? 0,
            downloads: summary?.downloadCount ?? 0,
          },
        };
      }

      // Concurrent initial summary row creation on resourceId: brief retry
      if (attempt < 2) {
        continue;
      }
      throw err;
    }
  }

  return { ok: false, reason: "CONFLICT_RETRY_EXHAUSTED" };
}

export async function recordSiteVisit(params: {
  eventId: string;
  path: string;
  visitorKey: string;
  identityType: AnalyticsIdentityType;
  now?: Date;
  prisma?: PrismaClient;
}): Promise<{ ok: boolean; ignored?: boolean; deduplicated?: boolean }> {
  const prisma = params.prisma ?? db;
  const cleanPath = (params.path || "/").slice(0, 512);

  if (
    !cleanPath.startsWith("/") ||
    cleanPath.startsWith("/admin") ||
    cleanPath.startsWith("/api") ||
    cleanPath.startsWith("/_next")
  ) {
    return { ok: true, ignored: true };
  }

  if (!params.eventId || params.eventId.length < 8 || params.eventId.length > 128) {
    return { ok: false };
  }

  try {
    await prisma.siteVisitEvent.create({
      data: {
        eventId: params.eventId,
        visitorKey: params.visitorKey,
        identityType: params.identityType,
        path: cleanPath,
        ...(params.now ? { createdAt: params.now } : {}),
      },
    });
    return { ok: true, deduplicated: false };
  } catch (err) {
    const { unique } = isUniqueConstraintError(err);
    if (unique) {
      return { ok: true, deduplicated: true };
    }
    throw err;
  }
}

export async function getPublicResourceCounts(
  resourceIds: string[],
  prisma: PrismaClient = db
): Promise<Record<string, PublicResourceCounts>> {
  const uniqueIds = Array.from(
    new Set(
      resourceIds.filter(
        (id) => typeof id === "string" && id.length > 0 && id.length <= 128
      )
    )
  ).slice(0, 150);

  if (uniqueIds.length === 0) {
    return {};
  }

  const [academicVisible, externalVisible, videoVisible] = await Promise.all([
    prisma.academicResource.findMany({
      where: { id: { in: uniqueIds }, ...publicResource },
      select: { id: true },
    }),
    prisma.externalResource.findMany({
      where: { id: { in: uniqueIds }, isVerified: true, subject: activeSubject },
      select: { id: true },
    }),
    prisma.videoLecture.findMany({
      where: { id: { in: uniqueIds }, isVerified: true, subject: activeSubject },
      select: { id: true },
    }),
  ]);

  const visibleIdSet = new Set<string>([
    ...academicVisible.map((r) => r.id),
    ...externalVisible.map((r) => r.id),
    ...videoVisible.map((r) => r.id),
  ]);

  const visibleIds = Array.from(visibleIdSet);
  const result: Record<string, PublicResourceCounts> = {};
  for (const id of visibleIds) {
    result[id] = { opens: 0, downloads: 0 };
  }

  if (visibleIds.length === 0) {
    return result;
  }

  const summaries = await prisma.resourceAnalyticsSummary.findMany({
    where: { resourceId: { in: visibleIds } },
    select: { resourceId: true, openCount: true, downloadCount: true },
  });

  for (const summary of summaries) {
    result[summary.resourceId] = {
      opens: summary.openCount,
      downloads: summary.downloadCount,
    };
  }

  return result;
}

function formatCategoryLabel(rawCode: string, fallbackName?: string | null): string {
  switch (rawCode) {
    case "SYLLABUS":
      return "Syllabus";
    case "PYQ":
      return "PYQ";
    case "NOTES":
      return "Study Notes";
    case "LAB_MANUAL":
      return "Lab Manual";
    case "PROJECT_ARCHIVE":
      return "Project Archive";
    case "EXTERNAL_RESOURCE":
      return "External Resource";
    case "VIDEO_LECTURE":
      return "Video Lecture";
    default:
      return fallbackName || rawCode;
  }
}

export async function getAdminAnalytics(options: {
  range?: AnalyticsRange;
  q?: string;
  sortBy?: AnalyticsSortField;
  sortDir?: AnalyticsSortDir;
  now?: Date;
  prisma?: PrismaClient;
}): Promise<AdminAnalyticsResponse> {
  const prisma = options.prisma ?? db;
  const range: AnalyticsRange =
    options.range === "7d" || options.range === "all" ? options.range : "30d";
  const sortBy: AnalyticsSortField = options.sortBy ?? "opens";
  const sortDir: AnalyticsSortDir = options.sortDir ?? "desc";
  const query = (options.q ?? "").trim().toLowerCase();

  const bounds = getIstDateRangeBounds(range, options.now ?? new Date());
  const createdAtWhere = bounds.start
    ? { gte: bounds.start, lte: bounds.end }
    : { lte: bounds.end };

  const [
    academics,
    externals,
    videos,
    summaries,
    byResourceAction,
    byResourceVisitor,
    distinctResourceVisitors,
    guestResourceVisitors,
    distinctSiteVisitors,
    guestSiteVisitors,
  ] = await Promise.all([
    prisma.academicResource.findMany({
      select: {
        id: true,
        title: true,
        isPublished: true,
        category: { select: { code: true, name: true } },
        subject: { select: { code: true, name: true, isActive: true } },
      },
    }),
    prisma.externalResource.findMany({
      select: {
        id: true,
        title: true,
        category: true,
        platform: true,
        isVerified: true,
        subject: { select: { code: true, name: true, isActive: true } },
      },
    }),
    prisma.videoLecture.findMany({
      select: {
        id: true,
        title: true,
        channelName: true,
        isVerified: true,
        subject: { select: { code: true, name: true, isActive: true } },
      },
    }),
    prisma.resourceAnalyticsSummary.findMany({
      select: { resourceId: true, openCount: true, downloadCount: true },
    }),
    prisma.resourceAnalyticsEvent.groupBy({
      by: ["resourceId", "actionType"],
      where: { createdAt: createdAtWhere },
      _count: { _all: true },
    }),
    prisma.resourceAnalyticsEvent.groupBy({
      by: ["resourceId", "visitorKey"],
      where: { createdAt: createdAtWhere },
    }),
    prisma.resourceAnalyticsEvent.groupBy({
      by: ["visitorKey"],
      where: { createdAt: createdAtWhere },
    }),
    prisma.resourceAnalyticsEvent.groupBy({
      by: ["visitorKey"],
      where: { createdAt: createdAtWhere, identityType: "GUEST" },
    }),
    prisma.siteVisitEvent.groupBy({
      by: ["visitorKey"],
      where: { createdAt: createdAtWhere },
    }),
    prisma.siteVisitEvent.groupBy({
      by: ["visitorKey"],
      where: { createdAt: createdAtWhere, identityType: "GUEST" },
    }),
  ]);

  const summaryMap = new Map<string, { openCount: number; downloadCount: number }>();
  for (const s of summaries) {
    summaryMap.set(s.resourceId, {
      openCount: s.openCount,
      downloadCount: s.downloadCount,
    });
  }

  const rangeCountsMap = new Map<string, { opens: number; downloads: number }>();
  let totalOpens = 0;
  let totalDownloads = 0;

  for (const row of byResourceAction) {
    const entry = rangeCountsMap.get(row.resourceId) ?? { opens: 0, downloads: 0 };
    const count = row._count._all;
    if (row.actionType === "OPEN") {
      entry.opens += count;
      totalOpens += count;
    } else if (row.actionType === "DOWNLOAD") {
      entry.downloads += count;
      totalDownloads += count;
    }
    rangeCountsMap.set(row.resourceId, entry);
  }

  const uniquePerResourceMap = new Map<string, number>();
  for (const pair of byResourceVisitor) {
    uniquePerResourceMap.set(
      pair.resourceId,
      (uniquePerResourceMap.get(pair.resourceId) ?? 0) + 1
    );
  }

  const rows: AdminResourceAnalyticsRow[] = [];

  for (const res of academics) {
    const isPublic = res.isPublished && res.subject.isActive;
    const rangeCounts = rangeCountsMap.get(res.id) ?? { opens: 0, downloads: 0 };
    const allTime = summaryMap.get(res.id) ?? { openCount: 0, downloadCount: 0 };
    if (
      !isPublic &&
      rangeCounts.opens === 0 &&
      rangeCounts.downloads === 0 &&
      allTime.openCount === 0 &&
      allTime.downloadCount === 0
    ) {
      continue;
    }
    rows.push({
      resourceId: res.id,
      resourceKind: "ACADEMIC_RESOURCE",
      resourceName: res.title,
      category: formatCategoryLabel(res.category.code, res.category.name),
      subjectCode: res.subject.code,
      subjectName: res.subject.name,
      opens: rangeCounts.opens,
      downloads: rangeCounts.downloads,
      uniqueUsers: uniquePerResourceMap.get(res.id) ?? 0,
      allTimeOpens: allTime.openCount,
      allTimeDownloads: allTime.downloadCount,
      measurementType: "FIRST_PARTY",
      isPublic,
    });
  }

  for (const ext of externals) {
    const isPublic = ext.isVerified && ext.subject.isActive;
    const rangeCounts = rangeCountsMap.get(ext.id) ?? { opens: 0, downloads: 0 };
    const allTime = summaryMap.get(ext.id) ?? { openCount: 0, downloadCount: 0 };
    if (
      !isPublic &&
      rangeCounts.opens === 0 &&
      rangeCounts.downloads === 0 &&
      allTime.openCount === 0 &&
      allTime.downloadCount === 0
    ) {
      continue;
    }
    rows.push({
      resourceId: ext.id,
      resourceKind: "EXTERNAL_RESOURCE",
      resourceName: `${ext.title}${ext.platform ? ` (${ext.platform})` : ""}`,
      category: "External Resource",
      subjectCode: ext.subject.code,
      subjectName: ext.subject.name,
      opens: rangeCounts.opens,
      downloads: rangeCounts.downloads,
      uniqueUsers: uniquePerResourceMap.get(ext.id) ?? 0,
      allTimeOpens: allTime.openCount,
      allTimeDownloads: allTime.downloadCount,
      measurementType: "EXTERNAL_OUTBOUND",
      isPublic,
    });
  }

  for (const vid of videos) {
    const isPublic = vid.isVerified && vid.subject.isActive;
    const rangeCounts = rangeCountsMap.get(vid.id) ?? { opens: 0, downloads: 0 };
    const allTime = summaryMap.get(vid.id) ?? { openCount: 0, downloadCount: 0 };
    if (
      !isPublic &&
      rangeCounts.opens === 0 &&
      rangeCounts.downloads === 0 &&
      allTime.openCount === 0 &&
      allTime.downloadCount === 0
    ) {
      continue;
    }
    rows.push({
      resourceId: vid.id,
      resourceKind: "VIDEO_LECTURE",
      resourceName: `${vid.title}${vid.channelName ? ` (${vid.channelName})` : ""}`,
      category: "Video Lecture",
      subjectCode: vid.subject.code,
      subjectName: vid.subject.name,
      opens: rangeCounts.opens,
      downloads: rangeCounts.downloads,
      uniqueUsers: uniquePerResourceMap.get(vid.id) ?? 0,
      allTimeOpens: allTime.openCount,
      allTimeDownloads: allTime.downloadCount,
      measurementType: "EXTERNAL_OUTBOUND",
      isPublic,
    });
  }

  const filtered = query
    ? rows.filter(
        (row) =>
          row.resourceName.toLowerCase().includes(query) ||
          row.category.toLowerCase().includes(query) ||
          (row.subjectCode && row.subjectCode.toLowerCase().includes(query)) ||
          (row.subjectName && row.subjectName.toLowerCase().includes(query))
      )
    : rows;

  const mult = sortDir === "asc" ? 1 : -1;
  filtered.sort((a, b) => {
    let cmp = 0;
    switch (sortBy) {
      case "name":
        cmp = a.resourceName.localeCompare(b.resourceName);
        break;
      case "category":
        cmp = a.category.localeCompare(b.category);
        break;
      case "downloads":
        cmp = a.downloads - b.downloads;
        break;
      case "uniqueUsers":
        cmp = a.uniqueUsers - b.uniqueUsers;
        break;
      case "opens":
      default:
        cmp = a.opens - b.opens;
        break;
    }
    if (cmp !== 0) return cmp * mult;
    return a.resourceName.localeCompare(b.resourceName) || a.resourceId.localeCompare(b.resourceId);
  });

  const uniqueWebsiteVisitors = distinctSiteVisitors.length;
  const guestVisitorKeys = new Set(guestSiteVisitors.map((v) => v.visitorKey));
  const guestVisitorEstimates = guestVisitorKeys.size;
  const authenticatedWebsiteVisitors = Math.max(0, uniqueWebsiteVisitors - guestVisitorEstimates);

  const uniqueResourceUsers = distinctResourceVisitors.length;
  const guestResourceKeys = new Set(guestResourceVisitors.map((v) => v.visitorKey));
  const guestResourceUserEstimates = guestResourceKeys.size;
  const authenticatedResourceUsers = Math.max(0, uniqueResourceUsers - guestResourceUserEstimates);

  return {
    range,
    timezone: "Asia/Kolkata",
    rangeStartIso: bounds.start ? bounds.start.toISOString() : null,
    rangeStartIstLabel: bounds.startLabelIst,
    totals: {
      totalOpens,
      totalDownloads,
      uniqueWebsiteVisitors,
      uniqueResourceUsers,
      guestVisitorEstimates,
      authenticatedWebsiteVisitors,
      guestResourceUserEstimates,
      authenticatedResourceUsers,
    },
    privacyNotice:
      "Signed-out guest counts are first-party cookie estimates deduplicated when linked to a signed-in account. No IP addresses, browser fingerprints, or visitor identifiers are stored or returned. External links track outbound requests only.",
    resources: filtered,
  };
}
