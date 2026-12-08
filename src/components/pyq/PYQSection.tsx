"use client";
import { Modal } from "@/components/ui/Modal";

import React, { useState, useMemo } from "react";
import { FileQuestion, Filter, Plus, Calendar, AlertCircle, X, Download, ExternalLink, HelpCircle } from "lucide-react";
import { PYQCard, PYQResource } from "./PYQCard";
import { PYQUploadModal } from "./PYQUploadModal";
import { ResourceRequestModal } from "@/components/modals/ResourceRequestModal";
import { useResourceAnalytics } from "@/components/analytics/ResourceAnalyticsProvider";

interface PYQSectionProps {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  initialPyqs: PYQResource[];
}

export function PYQSection({
  subjectId,
  subjectCode,
  subjectName,
  initialPyqs,
}: PYQSectionProps) {
  const [pyqs, setPyqs] = useState<PYQResource[]>(initialPyqs);
  const [selectedYear, setSelectedYear] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [requestModalOpen, setRequestModalOpen] = useState(false);
  const [previewPyq, setPreviewPyq] = useState<PYQResource | null>(null);
  const { trackResourceAction } = useResourceAnalytics();

  // Derive unique years available
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    pyqs.forEach((p) => {
      if (p.academicYear) years.add(p.academicYear);
    });
    return ["ALL", ...Array.from(years)];
  }, [pyqs]);

  // Filtered papers
  const filteredPyqs = useMemo(() => {
    return pyqs.filter((p) => {
      const matchesYear = selectedYear === "ALL" || p.academicYear === selectedYear;
      const matchesType = selectedType === "ALL" || p.examType === selectedType;
      return matchesYear && matchesType;
    });
  }, [pyqs, selectedYear, selectedType]);

  const refreshPyqs = async () => {
    try {
      const res = await fetch(`/api/pyq?subjectId=${subjectId}`);
      if (res.ok) {
        const data = await res.json();
        setPyqs(data.pyqs || []);
      }
    } catch (e) {
      console.error("Failed to refresh PYQ list", e);
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700/80">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 rounded-lg">
            <FileQuestion className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Previous-Year Question Papers (PYQs)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Archived papers and clearly labelled practice materials
            </p>
          </div>
        </div>

        <button
          onClick={() => setUploadModalOpen(true)}
          className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl shadow-sm transition"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Upload Question Paper
        </button>
      </div>

      {/* Filter Bar (if papers exist) */}
      {pyqs.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Year Filter */}
          <div className="flex items-center space-x-2 min-w-0 max-w-full">
            <span className="font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center">
              <Calendar className="h-3.5 w-3.5 mr-1" />
              Session:
            </span>
            <div className="flex items-center space-x-1 overflow-x-auto min-w-0">
              {availableYears.map((yr) => (
                <button
                  key={yr}
                  onClick={() => setSelectedYear(yr)}
                  className={`px-2.5 py-1 rounded-md font-semibold transition ${
                    selectedYear === yr
                      ? "bg-blue-700 text-white shadow-sm"
                      : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {yr === "ALL" ? `All (${pyqs.length})` : yr}
                </button>
              ))}
            </div>
          </div>

          {/* Exam Type Filter */}
          <div className="flex items-center space-x-2">
            <span className="font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center">
              <Filter className="h-3.5 w-3.5 mr-1" />
              Type:
            </span>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none"
            >
              <option value="ALL">All Types</option>
              <option value="END_SEMESTER">End-Semester Exams</option>
              <option value="MID_SEMESTER">Mid-Semester Exams</option>
              <option value="BACK_PAPER">Carry Over / Back</option>
            </select>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {filteredPyqs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredPyqs.map((pyq) => (
            <PYQCard
              key={pyq.id}
              pyq={pyq}
              onPreview={(item) => {
                trackResourceAction(item.id, "OPEN");
                setPreviewPyq(item);
              }}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 p-8 text-center">
          <div className="mx-auto w-12 h-12 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mb-3">
            <FileQuestion className="h-6 w-6" />
          </div>
          <h4 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-1">
            {pyqs.length === 0
              ? `No Question Papers Uploaded for ${subjectCode} Yet`
              : "No papers match your selected filter"}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mb-5 leading-relaxed">
            {pyqs.length === 0
              ? "Official previous-year end-semester and mid-semester papers for this subject can be archived here. Faculty members and department admins can upload verified papers."
              : "Try switching sessions or exam types to view all archived papers."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {pyqs.length === 0 ? (
              <>
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(true)}
                  className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-xl transition shadow-xs cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5 mr-1.5" />
                  Upload First Past Paper
                </button>
                <button
                  type="button"
                  onClick={() => setRequestModalOpen(true)}
                  className="inline-flex items-center px-4 py-2 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800/70 rounded-xl transition cursor-pointer"
                >
                  <HelpCircle className="h-3.5 w-3.5 mr-1.5" />
                  Request Past Papers
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedYear("ALL");
                  setSelectedType("ALL");
                }}
                className="inline-flex items-center px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl transition cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Upload Modal */}
      <PYQUploadModal
        subjectId={subjectId}
        subjectCode={subjectCode}
        subjectName={subjectName}
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onSuccess={refreshPyqs}
      />

      {/* Request Modal */}
      <ResourceRequestModal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        subject={{
          id: subjectId,
          code: subjectCode,
          name: subjectName,
        }}
        initialCategory="PYQ"
      />

      {/* In-Browser PDF Preview Modal */}
      {previewPyq && (
        <Modal label="Question paper preview" onClose={() => setPreviewPyq(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-4xl w-full h-[85vh] border border-slate-200 dark:border-slate-700 shadow-2xl flex flex-col overflow-hidden">
            {/* Header */}
            <div className="bg-slate-900 dark:bg-blue-600 text-white px-5 py-3.5 flex items-center justify-between">
              <div className="truncate">
                <h4 className="text-sm font-semibold truncate text-white">{previewPyq.title}</h4>
                <p className="text-xs text-slate-400">
                  Session {previewPyq.academicYear} • Archived resource — check source status
                </p>
              </div>
              <div className="flex items-center space-x-2 flex-shrink-0">
                <a
                  href={`/uploads/pyq/${previewPyq.storedFileName}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackResourceAction(previewPyq.id, "OPEN")}
                  className="px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg flex items-center"
                >
                  <ExternalLink className="h-3.5 w-3.5 mr-1" />
                  New Tab
                </a>
                <a
                  href={`/api/pyq/download?file=${encodeURIComponent(previewPyq.storedFileName)}&name=${encodeURIComponent(previewPyq.title)}`}
                  onClick={() => trackResourceAction(previewPyq.id, "DOWNLOAD")}
                  className="px-3 py-1 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-lg flex items-center"
                >
                  <Download className="h-3.5 w-3.5 mr-1" />
                  Download
                </a>
                <button aria-label="Close preview"
                  onClick={() => setPreviewPyq(null)}
                  className="p-1 text-slate-400 hover:text-white rounded-lg transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Embedded PDF Viewer */}
            <div className="flex-1 bg-slate-100 dark:bg-slate-700/70">
              <object
                data={`/uploads/pyq/${previewPyq.storedFileName}#toolbar=1`}
                type="application/pdf"
                className="w-full h-full"
              >
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <p className="text-sm text-slate-600 dark:text-slate-300 mb-4">
                    PDF preview not supported in this browser.
                  </p>
                  <a
                    href={`/api/pyq/download?file=${encodeURIComponent(previewPyq.storedFileName)}&name=${encodeURIComponent(previewPyq.title)}`}
                    onClick={() => trackResourceAction(previewPyq.id, "DOWNLOAD")}
                    className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg shadow-sm"
                  >
                    Download Question Paper PDF
                  </a>
                </div>
              </object>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

