"use client";
import { provenanceLabel } from "@/lib/resource-policy";
import { Modal } from "@/components/ui/Modal";
import { ResourceUploadModal } from "@/components/upload/ResourceUploadModal";
import { ResourceRequestModal } from "@/components/modals/ResourceRequestModal";
import { useResourceAnalytics } from "@/components/analytics/ResourceAnalyticsProvider";
import { ResourceCounters } from "@/components/analytics/ResourceCounters";

import React, { useState, useMemo } from "react";
import {
  Layers,
  BookOpen,
  FileText,
  Presentation,
  Bookmark,
  Download,
  ExternalLink,
  Eye,
  Search,
  Filter,
  CheckCircle2,
  X,
  UserCheck,
  Sparkles,
  Plus,
  PenTool,
  HelpCircle,
  Award
} from "lucide-react";

export interface NoteResource {
  id: string;
  title: string;
  originalFileName: string;
  storedFileName: string;
  provenanceStatus?: string;
  storagePath: string;
  fileSizeBytes: number;
  authorName?: string | null;
  unitNumber?: number | null;
  resourceType?: string | null;
  createdAt: Date | string;
}

interface NotesSectionProps {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  initialNotes: NoteResource[];
}

export function NotesSection({
  subjectId,
  subjectCode,
  subjectName,
  initialNotes,
}: NotesSectionProps) {
  const [notes, setNotes] = useState<NoteResource[]>(initialNotes);
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const { trackResourceAction } = useResourceAnalytics();
  const [selectedUnit, setSelectedUnit] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [previewNote, setPreviewNote] = useState<NoteResource | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [requestModalOpen, setRequestModalOpen] = useState(false);

  // Derive unique units available
  const availableUnits = useMemo(() => {
    const units = new Set<number>();
    notes.forEach((n) => {
      if (n.unitNumber !== null && n.unitNumber !== undefined) {
        units.add(n.unitNumber);
      }
    });
    return Array.from(units).sort((a, b) => a - b);
  }, [notes]);

  // Filtered notes
  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      const matchesType = selectedType === "ALL" || n.resourceType === selectedType;
      const matchesUnit =
        selectedUnit === "ALL" ||
        (selectedUnit === "FULL" && (n.unitNumber === null || n.unitNumber === undefined)) ||
        (n.unitNumber !== null && n.unitNumber !== undefined && n.unitNumber.toString() === selectedUnit);
      
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        n.title.toLowerCase().includes(q) ||
        (n.authorName && n.authorName.toLowerCase().includes(q)) ||
        (n.resourceType && n.resourceType.toLowerCase().includes(q));

      return matchesType && matchesUnit && matchesSearch;
    });
  }, [notes, selectedType, selectedUnit, searchQuery]);

  const getTypeIcon = (type?: string | null) => {
    switch (type) {
      case "LECTURE_NOTES":
      case "COMPLETE_NOTES":
        return <FileText className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
      case "HANDWRITTEN":
        return <PenTool className="h-4 w-4 text-amber-600 dark:text-amber-400" />;
      case "IMPORTANT_QUESTIONS":
        return <HelpCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" />;
      case "REVISION":
      case "SHORT_NOTES":
        return <Sparkles className="h-4 w-4 text-purple-600 dark:text-purple-400" />;
      case "UNIT_SUMMARY":
      case "UNIT_WISE":
        return <Bookmark className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
      case "PPT_SLIDES":
        return <Presentation className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />;
      case "FORMULA_SHEET":
      case "EXAM_PREP":
        return <BookOpen className="h-4 w-4 text-teal-600 dark:text-teal-400" />;
      default:
        return <Layers className="h-4 w-4 text-slate-600 dark:text-slate-300" />;
    }
  };

  const getTypeBadge = (type?: string | null) => {
    switch (type) {
      case "COMPLETE_NOTES":
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70">
            Complete Notes
          </span>
        );
      case "HANDWRITTEN":
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70">
            Handwritten Notes
          </span>
        );
      case "TYPED":
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/55 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800/70">
            Typed Notes
          </span>
        );
      case "REVISION":
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/55 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/70">
            Revision Notes
          </span>
        );
      case "IMPORTANT_QUESTIONS":
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/55 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/70">
            Important Questions
          </span>
        );
      case "EXAM_PREP":
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/55 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/70">
            Exam Prep
          </span>
        );
      case "LECTURE_NOTES":
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70">
            Lecture Notes
          </span>
        );
      case "UNIT_SUMMARY":
      case "UNIT_WISE":
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/55 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/70">
            Unit Summary
          </span>
        );
      case "PPT_SLIDES":
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/70">
            Presentation Slides
          </span>
        );
      case "FORMULA_SHEET":
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70">
            Formula Sheet
          </span>
        );
      default:
        return (
          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700/70 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
            Study Material
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700/80">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 rounded-lg">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Study Notes & Faculty Lecture Materials
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/70 uppercase tracking-wide">
                Verified Material
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Unit-wise notes, handwritten material, presentation slides, revision summaries, and formula sheets
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5">
          <button
            onClick={() => setUploadModalOpen(true)}
            className="inline-flex items-center justify-center px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow-xs transition"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Upload Study Notes
          </button>
        </div>
      </div>

      {/* Filter and Search Controls (if notes exist) */}
      {notes.length > 0 && (
        <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-3 text-xs">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 max-w-sm">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search notes, topics or contributor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Resource Type Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-1 text-[11px]">
                Type:
              </span>
              {[
                { key: "ALL", label: "All Types" },
                { key: "COMPLETE_NOTES", label: "Complete Notes" },
                { key: "HANDWRITTEN", label: "Handwritten" },
                { key: "LECTURE_NOTES", label: "Lecture Notes" },
                { key: "UNIT_SUMMARY", label: "Summaries" },
                { key: "REVISION", label: "Revision" },
                { key: "PPT_SLIDES", label: "PPTs" },
                { key: "FORMULA_SHEET", label: "Formula Sheets" },
              ].map((t) => (
                <button
                  key={t.key}
                  onClick={() => setSelectedType(t.key)}
                  className={`px-2.5 py-1 rounded-md font-semibold transition ${
                    selectedType === t.key
                      ? "bg-slate-900 dark:bg-blue-600 text-white shadow-sm"
                      : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Unit Filter Tabs */}
          {availableUnits.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60">
              <span className="font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mr-1 text-[11px]">
                Unit Scope:
              </span>
              <button
                onClick={() => setSelectedUnit("ALL")}
                className={`px-2.5 py-0.5 rounded-md font-semibold text-[11px] transition ${
                  selectedUnit === "ALL"
                    ? "bg-emerald-700 text-white"
                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                }`}
              >
                All Modules
              </button>
              {availableUnits.map((u) => (
                <button
                  key={u}
                  onClick={() => setSelectedUnit(u.toString())}
                  className={`px-2.5 py-0.5 rounded-md font-semibold text-[11px] transition ${
                    selectedUnit === u.toString()
                      ? "bg-emerald-700 text-white"
                      : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                  }`}
                >
                  Unit {u}
                </button>
              ))}
              <button
                onClick={() => setSelectedUnit("FULL")}
                className={`px-2.5 py-0.5 rounded-md font-semibold text-[11px] transition ${
                  selectedUnit === "FULL"
                    ? "bg-emerald-700 text-white"
                    : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700"
                }`}
              >
                Comprehensive Course Decks
              </button>
            </div>
          )}
        </div>
      )}

      {/* Notes Grid */}
      {filteredNotes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredNotes.map((note) => {
            const formattedSize = note.fileSizeBytes
              ? `${(note.fileSizeBytes / 1024).toFixed(0)} KB`
              : "PDF Document";
            const downloadUrl = `/api/notes/download?file=${encodeURIComponent(
              note.storedFileName
            )}&name=${encodeURIComponent(note.title)}`;

            return (
              <div
                key={note.id}
                className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 bg-slate-50 dark:bg-slate-900 rounded-lg border border-slate-100 dark:border-slate-700/80">
                        {getTypeIcon(note.resourceType)}
                      </div>
                      {getTypeBadge(note.resourceType)}
                    </div>

                    {note.unitNumber ? (
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700/70 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                        Unit {note.unitNumber}
                      </span>
                    ) : (
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/70">
                        Full Course
                      </span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition leading-snug">
                      {note.title}
                    </h3>
                    <p className="text-xs text-amber-800 dark:text-amber-300 mt-2">{provenanceLabel(note.provenanceStatus)}</p>
                    {note.authorName && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Contributor: <span className="font-medium text-slate-700 dark:text-slate-200">{note.authorName}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700/80 space-y-2.5 text-xs">
                  <ResourceCounters resourceId={note.id} />
                  <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-slate-400 text-[11px]">{formattedSize}</span>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => {
                        trackResourceAction(note.id, "OPEN");
                        setPreviewNote(note);
                      }}
                      className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition font-medium text-[11px]"
                    >
                      <Eye className="h-3.5 w-3.5 mr-1 text-slate-500 dark:text-slate-400" />
                      Preview
                    </button>

                    <a
                      href={downloadUrl}
                      onClick={() => trackResourceAction(note.id, "DOWNLOAD")}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg text-white bg-emerald-800 hover:bg-emerald-900 transition font-semibold text-[11px] shadow-sm"
                    >
                      <Download className="h-3.5 w-3.5 mr-1" />
                      Download
                    </a>
                  </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Empty State */
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-600 p-8 text-center space-y-3">
          <div className="mx-auto w-12 h-12 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center">
            <BookOpen className="h-6 w-6" />
          </div>
          <h4 className="text-base font-bold text-slate-800 dark:text-slate-100">
            {notes.length === 0
              ? `No Notes Available for ${subjectCode} Yet`
              : "No notes match your selected filter"}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
            {notes.length === 0
              ? "Students and faculty can contribute unit-wise handwritten notes, revision summaries, and lecture presentations."
              : "Try switching filters to view all available study materials."}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
            {notes.length === 0 ? (
              <>
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(true)}
                  className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl shadow-xs transition cursor-pointer"
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Upload First Study Notes
                </button>
                <button
                  type="button"
                  onClick={() => setRequestModalOpen(true)}
                  className="inline-flex items-center px-4 py-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800/70 rounded-xl shadow-xs transition cursor-pointer"
                >
                  <HelpCircle className="h-4 w-4 mr-1.5" />
                  Request Study Notes
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSelectedType("ALL");
                  setSelectedUnit("ALL");
                  setSearchQuery("");
                }}
                className="inline-flex items-center px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-700/70 hover:bg-slate-200 dark:hover:bg-slate-600 rounded-xl transition cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* In-Browser PDF Preview Modal */}
      {previewNote && (
        <Modal label="Notes document preview" onClose={() => setPreviewNote(null)}>
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 w-full max-w-5xl h-[90vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="bg-slate-900 dark:bg-blue-600 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-3 min-w-0">
                <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                  {getTypeIcon(previewNote.resourceType)}
                </div>
                <div className="truncate">
                  <h4 className="text-sm font-bold truncate text-white">
                    {previewNote.title}
                  </h4>
                  <div className="flex items-center space-x-2 text-xs text-slate-400 mt-0.5">
                    <span>{subjectCode}</span>
                    <span>•</span>
                    <span>{previewNote.authorName || "Study Notes"}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
                <a
                  href={`/api/notes/download?file=${encodeURIComponent(
                    previewNote.storedFileName
                  )}&view=inline`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackResourceAction(previewNote.id, "OPEN")}
                  className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-lg transition"
                >
                  <ExternalLink className="h-3.5 w-3.5 mr-1" />
                  Open Tab
                </a>

                <a
                  href={`/api/notes/download?file=${encodeURIComponent(
                    previewNote.storedFileName
                  )}&name=${encodeURIComponent(previewNote.title)}`}
                  onClick={() => trackResourceAction(previewNote.id, "DOWNLOAD")}
                  className="inline-flex items-center px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg shadow-sm transition"
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  Download
                </a>

                <button
                  aria-label="Close preview"
                  onClick={() => setPreviewNote(null)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Embedded PDF Viewer */}
            <div className="flex-1 bg-slate-100 dark:bg-slate-700/70 relative">
              <object
                data={`/api/notes/download?file=${encodeURIComponent(previewNote.storedFileName)}&view=inline#toolbar=1&navpanes=0`}
                type="application/pdf"
                className="w-full h-full"
              >
                <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                  <FileText className="h-12 w-12 text-slate-400 mb-3" />
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-2">
                    PDF Preview Not Supported by Browser
                  </p>
                  <a
                    href={`/api/notes/download?file=${encodeURIComponent(
                      previewNote.storedFileName
                    )}&name=${encodeURIComponent(previewNote.title)}`}
                    onClick={() => trackResourceAction(previewNote.id, "DOWNLOAD")}
                    className="inline-flex items-center px-4 py-2 text-xs font-semibold text-white bg-emerald-800 rounded-lg shadow-sm"
                  >
                    <Download className="h-4 w-4 mr-1.5" />
                    Download Document Instead
                  </a>
                </div>
              </object>
            </div>
          </div>
        </Modal>
      )}

      {/* Upload Modal */}
      {uploadModalOpen && (
        <ResourceUploadModal
          mode="NOTES"
          subjectId={subjectId}
          subjectCode={subjectCode}
          subjectName={subjectName}
          isOpen={uploadModalOpen}
          onClose={() => setUploadModalOpen(false)}
        />
      )}

      {/* Request Modal */}
      <ResourceRequestModal
        isOpen={requestModalOpen}
        onClose={() => setRequestModalOpen(false)}
        subject={{
          id: subjectId,
          code: subjectCode,
          name: subjectName,
        }}
        initialCategory="NOTES"
      />
    </div>
  );
}
