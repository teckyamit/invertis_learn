"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  BarChart3,
  Clock,
  Download,
  ExternalLink,
  Eye,
  Info,
  RefreshCw,
  Search,
  Users,
} from "lucide-react";

type AnalyticsRange = "7d" | "30d" | "all";
type SortField = "name" | "category" | "opens" | "downloads" | "uniqueUsers";
type SortDir = "asc" | "desc";

interface AdminResourceAnalyticsRow {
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
  measurementType: "FIRST_PARTY" | "EXTERNAL_OUTBOUND";
  isPublic: boolean;
}

interface AdminAnalyticsResponse {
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

const RANGE_OPTIONS: { value: AnalyticsRange; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "all", label: "All time" },
];

export function ResourceAnalyticsPanel() {
  const [range, setRange] = useState<AnalyticsRange>("30d");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortField>("opens");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [data, setData] = useState<AdminAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 200);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        range,
        sortBy,
        sortDir,
      });
      if (debouncedQuery) {
        params.set("q", debouncedQuery);
      }
      const res = await fetch(`/api/admin/analytics?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || `Failed to load analytics (${res.status})`);
      }
      const payload = (await res.json()) as AdminAnalyticsResponse;
      setData(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load resource analytics");
    } finally {
      setLoading(false);
    }
  }, [range, debouncedQuery, sortBy, sortDir]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const handleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir(field === "name" || field === "category" ? "asc" : "desc");
    }
  };

  const renderSortIcon = (field: SortField) => {
    if (sortBy !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400 inline ml-1" />;
    }
    return sortDir === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 inline ml-1" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 inline ml-1" />
    );
  };

  return (
    <div className="space-y-6" data-testid="resource-analytics-panel">
      {/* Header & Range Filter Controls */}
      <div className="bg-white dark:bg-slate-800 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              <h2 className="font-heading text-lg font-bold text-slate-900 dark:text-slate-100">
                Resource Analytics
              </h2>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              <span>Date ranges aligned to Asia/Kolkata (IST)</span>
              {data?.rangeStartIstLabel && (
                <span className="font-mono bg-slate-100 dark:bg-slate-700/70 px-2 py-0.5 rounded text-[11px] text-slate-700 dark:text-slate-200">
                  From {data.rangeStartIstLabel}
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Analytics date range"
              className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 p-1 border border-slate-200 dark:border-slate-700"
            >
              {RANGE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setRange(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    range === opt.value
                      ? "bg-white dark:bg-blue-600 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => void loadAnalytics()}
              aria-label="Refresh analytics"
              disabled={loading}
              className="inline-flex items-center px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600 transition disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Privacy Notice */}
        <div className="bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700/80 rounded-xl p-3 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
          <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            {data?.privacyNotice ||
              "Signed-out guest counts are first-party cookie estimates deduplicated when linked to a signed-in account. No IP addresses, browser fingerprints, or visitor identifiers are stored or exposed. Third-party external links measure outbound clicks only."}
          </p>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/70 rounded-xl p-4 text-xs text-red-700 dark:text-red-300 font-medium">
          {error}
        </div>
      )}

      {/* KPI Totals Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          data-testid="kpi-total-opens"
          className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-1.5"
        >
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Eye className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            Total resource opens
          </span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
            {data ? data.totals.totalOpens.toLocaleString("en-IN") : "—"}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Deliberate previews, tab views &amp; outbound link clicks
          </p>
        </div>

        <div
          data-testid="kpi-total-downloads"
          className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-1.5"
        >
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Download className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            Total resource downloads
          </span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
            {data ? data.totals.totalDownloads.toLocaleString("en-IN") : "—"}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            First-party PDF &amp; syllabus attachment downloads
          </p>
        </div>

        <div
          data-testid="kpi-unique-visitors"
          className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-1.5"
        >
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between gap-1.5">
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              Unique website visitors
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60">
              Estimate
            </span>
          </span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
            {data ? data.totals.uniqueWebsiteVisitors.toLocaleString("en-IN") : "—"}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {data
              ? `${data.totals.guestVisitorEstimates} guest est. · ${data.totals.authenticatedWebsiteVisitors} signed-in`
              : "All public page visits (cookie estimate)"}
          </p>
        </div>

        <div
          data-testid="kpi-unique-resource-users"
          className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs space-y-1.5"
        >
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center justify-between gap-1.5">
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Unique resource users
            </span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60">
              Estimate
            </span>
          </span>
          <p className="text-2xl font-extrabold text-slate-900 dark:text-slate-100 tabular-nums">
            {data ? data.totals.uniqueResourceUsers.toLocaleString("en-IN") : "—"}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {data
              ? `${data.totals.guestResourceUserEstimates} guest est. · ${data.totals.authenticatedResourceUsers} signed-in across site`
              : "Distinct visitors interacting with resources"}
          </p>
        </div>
      </div>

      {/* Search Bar & Resource Breakdown Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Resource Engagement Breakdown
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {data
                ? `${data.resources.length} tracked resources matching filters`
                : "Loading resource records..."}
            </p>
          </div>

          <div className="relative w-full sm:w-80">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search resource, category, subject..."
              aria-label="Search analytics resources"
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Tablet & Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700 text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900/70">
              <tr>
                <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">
                  <button
                    type="button"
                    onClick={() => handleSort("name")}
                    className="inline-flex items-center hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                  >
                    Resource name
                    {renderSortIcon("name")}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 text-left font-semibold text-slate-700 dark:text-slate-200">
                  <button
                    type="button"
                    onClick={() => handleSort("category")}
                    className="inline-flex items-center hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                  >
                    Category
                    {renderSortIcon("category")}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold text-slate-700 dark:text-slate-200">
                  <button
                    type="button"
                    onClick={() => handleSort("opens")}
                    className="inline-flex items-center justify-end hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                  >
                    Opens
                    {renderSortIcon("opens")}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold text-slate-700 dark:text-slate-200">
                  <button
                    type="button"
                    onClick={() => handleSort("downloads")}
                    className="inline-flex items-center justify-end hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                  >
                    Downloads
                    {renderSortIcon("downloads")}
                  </button>
                </th>
                <th scope="col" className="px-4 py-3 text-right font-semibold text-slate-700 dark:text-slate-200">
                  <button
                    type="button"
                    onClick={() => handleSort("uniqueUsers")}
                    className="inline-flex items-center justify-end hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                  >
                    Unique users
                    {renderSortIcon("uniqueUsers")}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
              {loading && !data ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                    Loading analytics metrics...
                  </td>
                </tr>
              ) : data && data.resources.length > 0 ? (
                data.resources.map((row) => (
                  <tr
                    key={row.resourceId}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-700/30 transition"
                  >
                    <td className="px-4 py-3 text-slate-900 dark:text-slate-100 max-w-md">
                      <div className="font-semibold leading-snug">{row.resourceName}</div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {row.subjectCode && (
                          <span className="font-mono bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-200">
                            {row.subjectCode}
                          </span>
                        )}
                        {row.measurementType === "EXTERNAL_OUTBOUND" && (
                          <span
                            title="Third-party URL: measurable only as outbound click requests"
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800/60 font-medium"
                          >
                            <ExternalLink className="h-3 w-3" />
                            External Request
                          </span>
                        )}
                        {!row.isPublic && (
                          <span className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium">
                            Unpublished / Preserved
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {row.category}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                      {row.opens.toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                      {row.measurementType === "EXTERNAL_OUTBOUND" ? (
                        <span className="text-slate-400 dark:text-slate-500" title="External links record outbound opens only">
                          N/A
                        </span>
                      ) : (
                        row.downloads.toLocaleString("en-IN")
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900 dark:text-slate-100 tabular-nums whitespace-nowrap">
                      {row.uniqueUsers.toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500 dark:text-slate-400">
                    No matching resources found for the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View (<768px) */}
        <div className="md:hidden divide-y divide-slate-200 dark:divide-slate-700">
          {data && data.resources.length > 0 ? (
            <>
              <div className="p-3 bg-slate-50 dark:bg-slate-900/70 flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-semibold text-slate-500 dark:text-slate-400 mr-1">Sort:</span>
                {(
                  [
                    ["name", "Name"],
                    ["category", "Category"],
                    ["opens", "Opens"],
                    ["downloads", "Downloads"],
                    ["uniqueUsers", "Unique users"],
                  ] as [SortField, string][]
                ).map(([field, label]) => (
                  <button
                    key={field}
                    type="button"
                    onClick={() => handleSort(field)}
                    className={`px-2 py-1 rounded-lg border text-[11px] font-medium ${
                      sortBy === field
                        ? "bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300"
                        : "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {label} {sortBy === field ? (sortDir === "asc" ? "↑" : "↓") : ""}
                  </button>
                ))}
              </div>
              {data.resources.map((row) => (
                <div key={row.resourceId} className="p-4 space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {row.resourceName}
                    </div>
                    <span className="shrink-0 text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                      {row.category}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                    {row.subjectCode && (
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        {row.subjectCode}
                      </span>
                    )}
                    {row.measurementType === "EXTERNAL_OUTBOUND" && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 font-medium">
                        External Request
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-2">
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400">Opens</span>
                      <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        {row.opens}
                      </span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-2">
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400">Downloads</span>
                      <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        {row.measurementType === "EXTERNAL_OUTBOUND" ? "N/A" : row.downloads}
                      </span>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-2">
                      <span className="block text-[10px] text-slate-500 dark:text-slate-400">Unique users</span>
                      <span className="font-bold text-slate-900 dark:text-slate-100 tabular-nums">
                        {row.uniqueUsers}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
              {loading ? "Loading analytics metrics..." : "No matching resources found."}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
