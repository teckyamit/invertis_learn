"use client";

import React from "react";
import { Download, ExternalLink } from "lucide-react";
import {
  PublicResourceCounts,
  useResourceAnalytics,
} from "@/components/analytics/ResourceAnalyticsProvider";
import { ResourceCounters } from "@/components/analytics/ResourceCounters";

interface ProjectTemplateActionsProps {
  resourceId: string;
  storedFileName: string;
  title: string;
  formattedSize: string;
  initialCounts?: PublicResourceCounts;
}

export function ProjectTemplateActions({
  resourceId,
  storedFileName,
  title,
  formattedSize,
  initialCounts,
}: ProjectTemplateActionsProps) {
  const { trackResourceAction } = useResourceAnalytics();
  const baseUrl = `/api/projects/download?file=${encodeURIComponent(
    storedFileName
  )}&name=${encodeURIComponent(title)}`;
  const openUrl = `${baseUrl}&inline=1`;

  return (
    <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-700/80">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-[11px] text-slate-400 font-mono">
          {formattedSize}
        </span>
        <ResourceCounters resourceId={resourceId} initialCounts={initialCounts} />
      </div>

      <div className="flex items-center justify-end gap-2">
        <a
          href={openUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackResourceAction(resourceId, "OPEN")}
          className="inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition"
          title="Open PDF in a new tab"
        >
          <ExternalLink className="h-3.5 w-3.5 mr-1" />
          Open
        </a>
        <a
          href={baseUrl}
          download={storedFileName}
          onClick={() => trackResourceAction(resourceId, "DOWNLOAD")}
          className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-white bg-brand-navy dark:bg-blue-600 hover:bg-brand-blue rounded-lg shadow-xs transition"
          title="Download official PDF"
        >
          <Download className="h-3.5 w-3.5 mr-1" />
          Download
        </a>
      </div>
    </div>
  );
}
