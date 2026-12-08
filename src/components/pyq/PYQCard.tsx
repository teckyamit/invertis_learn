"use client";
import { provenanceLabel } from "@/lib/resource-policy";

import React from "react";
import { Download, FileText, Calendar, CheckCircle2, Award, Eye, ExternalLink } from "lucide-react";
import { useResourceAnalytics } from "@/components/analytics/ResourceAnalyticsProvider";
import { ResourceCounters } from "@/components/analytics/ResourceCounters";

export interface PYQResource {
  id: string;
  title: string;
  originalFileName: string;
  storedFileName: string;
  provenanceStatus?: string;
  storagePath: string;
  fileSizeBytes: number;
  academicYear: string | null;
  examType: string | null;
  hasSolutions: boolean;
  createdAt: string | Date;
  openCount?: number;
  downloadCount?: number;
}

interface PYQCardProps {
  pyq: PYQResource;
  onPreview?: (pyq: PYQResource) => void;
}

export function PYQCard({ pyq, onPreview }: PYQCardProps) {
  const { trackResourceAction } = useResourceAnalytics();
  const initialCounts =
    typeof pyq.openCount === "number" && typeof pyq.downloadCount === "number"
      ? { opens: pyq.openCount, downloads: pyq.downloadCount }
      : undefined;
  const formattedSize = pyq.fileSizeBytes
    ? `${(pyq.fileSizeBytes / 1024).toFixed(0)} KB`
    : "PDF";

  const downloadUrl = `/api/pyq/download?file=${encodeURIComponent(pyq.storedFileName)}&name=${encodeURIComponent(pyq.title)}`;
  const viewUrl = `/api/pyq/download?file=${encodeURIComponent(pyq.storedFileName)}&name=${encodeURIComponent(pyq.title)}&inline=1`;

  const examTypeLabel =
    pyq.examType === "MID_SEMESTER"
      ? "Mid-Semester Examination"
      : pyq.examType === "BACK_PAPER"
      ? "Carry Over / Back Paper"
      : "End-Semester Examination";

  const examTypeBadge =
    pyq.examType === "MID_SEMESTER"
      ? "bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/70"
      : pyq.examType === "BACK_PAPER"
      ? "bg-purple-50 dark:bg-purple-950/55 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800/70"
      : "bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800/70";

  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-400 dark:hover:border-blue-500 hover:shadow-md transition p-4 sm:p-5 flex flex-col justify-between group">
      <div>
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center text-xs font-bold px-2.5 py-1 bg-slate-900 dark:bg-blue-600 text-white rounded-md tracking-wider shrink-0">
            <Calendar className="h-3 w-3 mr-1 text-amber-400" />
            Session {pyq.academicYear || "Past Year"}
          </span>
          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${examTypeBadge}`}>
            {examTypeLabel}
          </span>
        </div>

        {/* Paper Title */}
        <h4 className="font-bold text-slate-900 dark:text-slate-100 group-hover:text-blue-800 dark:group-hover:text-blue-200 transition line-clamp-2 text-sm leading-snug mb-2">
          {pyq.title}
        </h4>
        <p className="text-xs text-amber-800 dark:text-amber-300 mt-2">{provenanceLabel(pyq.provenanceStatus)}</p>

        {/* Details */}
        <div className="flex items-center space-x-3 text-xs text-slate-500 dark:text-slate-400 mb-4">
          <span className="flex items-center">
            <FileText className="h-3.5 w-3.5 mr-1 text-slate-400" />
            {formattedSize}
          </span>
          <span>•</span>
          {pyq.hasSolutions ? (
            <span className="inline-flex items-center text-emerald-700 dark:text-emerald-300 font-semibold">
              <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-emerald-600 dark:text-emerald-400" />
              Solutions Included
            </span>
          ) : (
            <span className="text-slate-400">Question Paper Only</span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-700/80 space-y-2.5">
        <ResourceCounters resourceId={pyq.id} initialCounts={initialCounts} />
        <div className="flex items-center justify-between gap-2">
        <a
          href={viewUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackResourceAction(pyq.id, "OPEN")}
          className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-lg transition min-h-[38px]"
          title="Open question paper in a new tab"
        >
          <ExternalLink className="h-3.5 w-3.5 mr-1 text-slate-500 dark:text-slate-400" />
          View PDF
        </a>

        <a
          href={downloadUrl}
          download={pyq.storedFileName}
          onClick={() => trackResourceAction(pyq.id, "DOWNLOAD")}
          className="flex-1 inline-flex items-center justify-center px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-sm transition min-h-[38px]"
          title="Download question paper PDF"
        >
          <Download className="h-3.5 w-3.5 mr-1" />
          Download PDF
        </a>
        </div>
      </div>
    </div>
  );
}

