import React from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { Breadcrumbs } from "@/components/syllabus/Breadcrumbs";
import { ContentNotice } from "@/components/resources/ContentNotice";
import {
  Layers,
  ShieldCheck,
  ArrowRight,
  Calendar,
  BookOpen,
  Presentation,
  FileText,
  BookmarkCheck,
  UserCheck
} from "lucide-react";
import { 
  getProgrammeCurriculumStats, 
  getProgrammeDisplayName 
} from "@/lib/lateralEntry";

export const dynamic = "force-dynamic";

export default async function NotesProgrammeListPage() {
  const programmes = await db.programme.findMany({
    where: { isActive: true, hasOfficialSyllabus: true },
    include: {
      department: true,
      curriculumVersions: {
        where: { isCurrent: true },
        include: {
          semesters: {
            include: {
              subjects: {
                include: {
                  resources: {
                    where: {
                      category: { code: "NOTES" },
                      isPublished: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    orderBy: { degreeLevel: "desc" },
  });

  // Calculate totals
  const totalNotes = await db.academicResource.count({
    where: { category: { code: "NOTES" }, isPublished: true },
  });

  const lectureNotesCount = await db.academicResource.count({
    where: { category: { code: "NOTES" }, resourceType: "LECTURE_NOTES", isPublished: true },
  });

  const unitSummariesCount = await db.academicResource.count({
    where: { category: { code: "NOTES" }, resourceType: "UNIT_SUMMARY", isPublished: true },
  });

  const pptSlidesCount = await db.academicResource.count({
    where: { category: { code: "NOTES" }, resourceType: "PPT_SLIDES", isPublished: true },
  });

  return (
    <div className="w-full min-h-screen py-8 sm:py-12">
      <div className="site-container space-y-8">
        {/* Navigation Breadcrumbs */}
        <Breadcrumbs items={[{ label: "Learning Notes & Materials" }]} />

        {/* Header Banner */}
        <div className="card-hero bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-6 sm:p-10 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-50/70 dark:bg-indigo-950/45 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
          <div className="relative z-10 max-w-4xl space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/55 text-indigo-800 dark:text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-2 border border-indigo-200 dark:border-indigo-800/70">
              <ShieldCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>Faculty Learning Resources Hub</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Faculty Lecture Notes & Learning Materials
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              Explore faculty-verified lecture notes, unit summaries, lecture presentations (PPTs), and quick revision formula sheets for Invertis University engineering programmes.
            </p>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100 dark:border-slate-700/80">
              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-700/80">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Total Notes</span>
                <span className="text-xl font-bold text-slate-900 dark:text-slate-100">{totalNotes} Resources</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-700/80">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Lecture Notes</span>
                <span className="text-xl font-bold text-emerald-700 dark:text-emerald-300">{lectureNotesCount} Notes</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-700/80">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Unit Summaries</span>
                <span className="text-xl font-bold text-purple-700 dark:text-purple-300">{unitSummariesCount} Summaries</span>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-700/80">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Slide Decks</span>
                <span className="text-xl font-bold text-blue-700 dark:text-blue-300">{pptSlidesCount} PPTs</span>
              </div>
            </div>
          </div>
        </div>

        {/* Resource Provenance Disclaimer */}
        <ContentNotice compact />

        {/* Programme Selection Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Select Your Academic Programme
            </h2>
            <span className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800/70">
              Phase 3 Verified
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {programmes.map((prog) => {
              const stats = getProgrammeCurriculumStats(prog, programmes);
              const displayName = getProgrammeDisplayName(prog.code, prog.name);

              return (
                <div
                  key={prog.id}
                  className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 hover:border-emerald-500 hover:shadow-lg transition-all duration-200 p-6 flex flex-col justify-between group"
                >
                  <div>
                    {/* Top Row: Degree Level & Duration */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-bold px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 rounded-full border border-emerald-200 dark:border-emerald-800/70">
                        {prog.degreeLevel === "UNDERGRADUATE" ? "Undergraduate (UG)" : "Postgraduate (PG)"}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-700/70 px-2.5 py-1 rounded-md flex items-center">
                        <Calendar className="h-3 w-3 mr-1 text-slate-400" />
                        {prog.durationYears} Years
                      </span>
                    </div>

                    {/* Programme Code & Title */}
                    <div className="space-y-1 mb-6">
                      <span className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                        {prog.code}
                      </span>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition">
                        {displayName}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {prog.department.name}
                      </p>
                    </div>

                    {/* Resource Counts */}
                    <div className="grid grid-cols-2 gap-3 mb-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-700/80">
                      <div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 block mb-0.5">Available Notes</span>
                        <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{stats.resourceCount} Documents</span>
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 block mb-0.5">Academic Semesters</span>
                        <span className="text-lg font-bold text-slate-900 dark:text-slate-100">{stats.semesterCount} Semesters</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <Link
                    href={`/notes/${encodeURIComponent(prog.code)}`}
                    className="w-full inline-flex items-center justify-center px-4 py-3 rounded-xl text-xs font-semibold text-white bg-slate-900 dark:bg-blue-600 group-hover:bg-emerald-800 shadow-sm transition"
                  >
                    <span>Browse {prog.code} Notes</span>
                    <ArrowRight className="h-4 w-4 ml-1.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

