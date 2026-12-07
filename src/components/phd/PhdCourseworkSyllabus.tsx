"use client";

import React, { useState } from "react";
import { 
  BookOpen, 
  FileText, 
  CheckCircle2, 
  ExternalLink, 
  Award, 
  Layers, 
  ChevronDown, 
  ChevronUp,
  Download,
  ShieldCheck,
  Scale,
  Sparkles,
  Bookmark
} from "lucide-react";
import { PHD_PROGRAM_DETAILS } from "@/data/phdData";

export function PhdCourseworkSyllabus() {
  const p = PHD_PROGRAM_DETAILS;
  const [expandedSubject, setExpandedSubject] = useState<string>("PhD-032");
  const [filterType, setFilterType] = useState<string>("ALL");

  const totalCredits = p.courseworkStructure.reduce((acc, curr) => acc + curr.credits, 0);

  const filteredCourses = p.courseworkStructure.filter((c) => {
    if (filterType === "ALL") return true;
    if (filterType === "CORE") return c.type === "COMPULSORY" || c.type === "DEPARTMENTAL";
    if (filterType === "ELECTIVE") return c.type === "ELECTIVE";
    if (filterType === "ETHICS") return c.type === "ETHICS" || c.type === "SEMINAR";
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Coursework Overview Banner */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-6 sm:p-7 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100 dark:border-slate-700/80">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-900/50 text-brand-blue dark:text-blue-400">
                Pre-Ph.D. Coursework
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Official Invertis University Doctoral Curriculum
              </span>
            </div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-brand-navy dark:text-slate-100">
              Official Ph.D. Coursework Syllabus & Modules
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-3xl">
              As mandated by UGC Ph.D. Regulations and Invertis University guidelines, doctoral candidates complete 
              prescribed core courses and specialization electives with at least <strong>55% aggregate marks</strong> 
              to confirm doctoral registration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={p.officialSyllabusUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-navy dark:bg-blue-600 text-white text-xs font-bold hover:bg-slate-900 dark:hover:bg-blue-500 transition shadow-xs"
            >
              <FileText className="w-4 h-4 text-amber-400" />
              <span>Download Official Syllabus PDF</span>
              <ExternalLink className="w-3.5 h-3.5 ml-0.5 opacity-80" />
            </a>
          </div>
        </div>

        {/* Credit Breakdown Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6">
          <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200/70 dark:border-slate-700/70 text-center sm:text-left">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Coursework Minimum</span>
            <span className="font-heading text-xl sm:text-2xl font-extrabold text-brand-navy dark:text-slate-100">12 Credits</span>
          </div>
          <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200/70 dark:border-slate-700/70 text-center sm:text-left">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Passing Benchmark</span>
            <span className="font-heading text-xl sm:text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">55% Marks</span>
          </div>
          <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200/70 dark:border-slate-700/70 text-center sm:text-left">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Digitized Subjects</span>
            <span className="font-heading text-xl sm:text-2xl font-extrabold text-purple-700 dark:text-purple-300">{p.courseworkStructure.length} Subjects</span>
          </div>
          <div className="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200/70 dark:border-slate-700/70 text-center sm:text-left">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Assessment Scheme</span>
            <span className="font-heading text-xl sm:text-2xl font-extrabold text-brand-blue dark:text-blue-400">Theory + RAC Viva</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-3">
        <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mr-2">Curriculum Filter:</span>
        <button
          type="button"
          onClick={() => setFilterType("ALL")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            filterType === "ALL" ? "bg-brand-navy dark:bg-blue-600 text-white shadow-2xs" : "bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
          }`}
        >
          All Subjects ({p.courseworkStructure.length})
        </button>
        <button
          type="button"
          onClick={() => setFilterType("CORE")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            filterType === "CORE" ? "bg-brand-navy dark:bg-blue-600 text-white shadow-2xs" : "bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
          }`}
        >
          Core Courses (PhDRM 101, PhD-032)
        </button>
        <button
          type="button"
          onClick={() => setFilterType("ELECTIVE")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            filterType === "ELECTIVE" ? "bg-brand-navy dark:bg-blue-600 text-white shadow-2xs" : "bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
          }`}
        >
          Specialization Electives (PhDCS 103, 104, 105)
        </button>
        <button
          type="button"
          onClick={() => setFilterType("ETHICS")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
            filterType === "ETHICS" ? "bg-brand-navy dark:bg-blue-600 text-white shadow-2xs" : "bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
          }`}
        >
          Ethics & Seminar (RPE 101, PhD-SEM)
        </button>
      </div>

      {/* Coursework Cards */}
      <div className="space-y-4">
        {filteredCourses.map((course) => {
          const isExpanded = expandedSubject === course.paperCode;
          const getTypeBadge = (type: string) => {
            switch (type) {
              case "COMPULSORY":
                return "bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800/70";
              case "DEPARTMENTAL":
                return "bg-indigo-100 dark:bg-indigo-900/50 text-indigo-800 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800/70";
              case "ELECTIVE":
                return "bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800/70";
              case "ETHICS":
                return "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70";
              case "SEMINAR":
                return "bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800/70";
              default:
                return "bg-slate-100 dark:bg-slate-700/70 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700";
            }
          };

          return (
            <div 
              key={course.paperCode}
              className={`border rounded-xl transition bg-white dark:bg-slate-800 shadow-2xs overflow-hidden ${
                isExpanded ? "border-brand-blue/50 ring-1 ring-brand-blue/20" : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedSubject(isExpanded ? "" : course.paperCode)}
                className="w-full text-left p-5 sm:p-6 flex items-start justify-between gap-4 cursor-pointer"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-700/70 text-brand-navy dark:text-slate-100 flex flex-col items-center justify-center font-bold shrink-0 border border-slate-200 dark:border-slate-700">
                    <span className="text-xs font-mono font-bold leading-tight">{course.paperCode.split(" ")[0]}</span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold">{course.credits} Cr</span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-700/70 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                        {course.paperCode}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getTypeBadge(course.type)}`}>
                        {course.type}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {course.credits} Credits ({course.credits * 25} Hours Workload)
                      </span>
                    </div>

                    <h3 className="font-heading text-base sm:text-lg font-bold text-brand-navy dark:text-slate-100">
                      {course.title}
                    </h3>

                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                      {course.description}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5 text-brand-blue dark:text-blue-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-5 sm:px-6 pb-6 pt-2 border-t border-slate-100 dark:border-slate-700/80 space-y-5 bg-slate-50/40 dark:bg-slate-900/40">
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {course.description}
                  </p>

                  {/* Modules */}
                  <div className="space-y-3">
                    <h4 className="font-heading text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-brand-blue dark:text-blue-400" />
                      <span>Official Modules & Detailed Syllabus Contents</span>
                    </h4>

                    <div className="grid grid-cols-1 gap-3">
                      {course.modules.map((mod, modIdx) => (
                        <div key={modIdx} className="p-4 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-slate-700/90 shadow-2xs">
                          <h5 className="font-heading text-xs sm:text-sm font-bold text-brand-navy dark:text-slate-100 mb-2.5">
                            {mod.title}
                          </h5>
                          <ul className="space-y-1.5">
                            {mod.topics.map((t, tIdx) => (
                              <li key={tIdx} className="text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-brand-blue shrink-0 mt-1.5"></span>
                                <span className="leading-relaxed">{t}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Reference Books */}
                  {course.referenceBooks && course.referenceBooks.length > 0 && (
                    <div className="space-y-2.5 pt-2">
                      <h4 className="font-heading text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                        <BookOpen className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                        <span>Recommended Reference Books (Official Syllabus)</span>
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {course.referenceBooks.map((book, bIdx) => (
                          <div key={bIdx} className="p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2 shadow-2xs">
                            <span className="w-5 h-5 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                              {bIdx + 1}
                            </span>
                            <span className="leading-snug">{book}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
