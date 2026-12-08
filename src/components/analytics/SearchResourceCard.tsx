"use client";

import React from "react";
import Link from "next/link";
import { Download, ExternalLink, FileText } from "lucide-react";
import {
  PublicResourceCounts,
  useResourceAnalytics,
} from "@/components/analytics/ResourceAnalyticsProvider";
import { ResourceCounters } from "@/components/analytics/ResourceCounters";

export interface SearchResourceCardItem {
  id: string;
  title: string;
  storedFileName: string;
  categoryCode: string;
  categoryName: string;
  subjectCode: string;
  subjectName: string;
  programmeCode: string;
  semesterNumber: number;
  initialCounts?: PublicResourceCounts;
}

function downloadBaseForCategory(categoryCode: string): string {
  switch (categoryCode) {
    case "SYLLABUS":
      return "/api/syllabus/download";
    case "PYQ":
      return "/api/pyq/download";
    case "NOTES":
      return "/api/notes/download";
    case "LAB_MANUAL":
      return "/api/lab-manual/download";
    case "PROJECT_ARCHIVE":
      return "/api/projects/download";
    default:
      return "/api/syllabus/download";
  }
}

export function SearchResourceCard({
  item,
}: {
  item: SearchResourceCardItem;
}) {
  const { trackResourceAction } = useResourceAnalytics();
  const basePath = downloadBaseForCategory(item.categoryCode);
  const openUrl = `${basePath}?id=${encodeURIComponent(
    item.id
  )}&file=${encodeURIComponent(item.storedFileName)}&name=${encodeURIComponent(
    item.title
  )}&inline=1`;
  const downloadUrl = `${basePath}?id=${encodeURIComponent(
    item.id
  )}&file=${encodeURIComponent(item.storedFileName)}&name=${encodeURIComponent(
    item.title
  )}`;

  return (
    <div
      data-testid={`search-resource-card-${item.id}`}
      className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm hover:border-blue-400 dark:hover:border-blue-500 transition flex flex-col justify-between gap-3"
    >
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60">
            <FileText className="h-3 w-3" />
            {item.categoryName}
          </span>
          <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {item.subjectCode}
          </span>
        </div>

        <h3 className="font-heading font-bold text-slate-900 dark:text-slate-100 text-sm leading-snug line-clamp-2">
          {item.title}
        </h3>

        <Link
          href={`/syllabus/${encodeURIComponent(
            item.programmeCode
          )}/semester/${item.semesterNumber}/${encodeURIComponent(
            item.subjectCode
          )}`}
          className="inline-block text-xs text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition truncate max-w-full"
        >
          {item.programmeCode} · Sem {item.semesterNumber} · {item.subjectName}
        </Link>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-slate-700/80 space-y-2.5">
        <ResourceCounters
          resourceId={item.id}
          initialCounts={item.initialCounts}
        />
        <div className="flex items-center gap-2">
          <a
            href={openUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackResourceAction(item.id, "OPEN")}
            className="flex-1 inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition"
          >
            <ExternalLink className="h-3.5 w-3.5 mr-1" />
            Open
          </a>
          <a
            href={downloadUrl}
            download={item.storedFileName}
            onClick={() => trackResourceAction(item.id, "DOWNLOAD")}
            className="flex-1 inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-xs transition"
          >
            <Download className="h-3.5 w-3.5 mr-1" />
            Download
          </a>
        </div>
      </div>
    </div>
  );
}
