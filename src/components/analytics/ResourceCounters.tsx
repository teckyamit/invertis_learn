"use client";

import React, { useEffect } from "react";
import {
  PublicResourceCounts,
  useResourceAnalytics,
} from "@/components/analytics/ResourceAnalyticsProvider";

interface ResourceCountersProps {
  resourceId: string;
  initialCounts?: PublicResourceCounts;
  className?: string;
}

export function ResourceCounters({
  resourceId,
  initialCounts,
  className = "",
}: ResourceCountersProps) {
  const { getCounts, registerResourceIds } = useResourceAnalytics();

  useEffect(() => {
    if (!resourceId) return;
    registerResourceIds(
      [resourceId],
      initialCounts ? { [resourceId]: initialCounts } : undefined
    );
  }, [resourceId, initialCounts, registerResourceIds]);

  const counts = getCounts(resourceId, initialCounts);
  const openLabel = counts.opens === 1 ? "open" : "opens";
  const downloadLabel = counts.downloads === 1 ? "download" : "downloads";

  return (
    <p
      data-testid={`resource-counters-${resourceId}`}
      aria-label={`${counts.opens} ${openLabel} and ${counts.downloads} ${downloadLabel}`}
      className={`inline-flex flex-wrap items-center gap-x-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 tabular-nums ${className}`}
    >
      <span>
        {counts.opens.toLocaleString("en-IN")} {openLabel}
      </span>
      <span className="text-slate-400 dark:text-slate-600" aria-hidden="true">
        ·
      </span>
      <span>
        {counts.downloads.toLocaleString("en-IN")} {downloadLabel}
      </span>
    </p>
  );
}
