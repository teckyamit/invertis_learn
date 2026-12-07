import React from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { ContentNotice } from "@/components/resources/ContentNotice";
import {
  FolderGit2,
  FileText,
  Download,
  Calendar,
  Layers,
  ChevronRight,
  ShieldCheck,
  Award,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  Cpu,
  GraduationCap
} from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ProjectsHubPage() {
  // Fetch all PROJECT_ARCHIVE category resources
  const projectResources = await db.academicResource.findMany({
    where: {
      category: { code: "PROJECT_ARCHIVE" },
      isPublished: true,
    },
    include: {
      subject: {
        include: {
          semester: {
            include: {
              curriculumVersion: {
                include: { programme: true },
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  // Unique document templates
  const uniqueTemplates = Array.from(
    new Map(projectResources.map((r) => [r.storedFileName, r])).values()
  );

  // Capstone subjects
  const capstoneSubjects = await db.subject.findMany({
    where: {
      OR: [
        { code: { in: ["BCS-753", "BCS-754", "BCS-854"] } },
        { code: { in: ["BCSAI 706", "BCSAI 801", "BCSAI 802"] } },
        { code: { in: ["MCS-151", "MCS-251", "MCS351", "MCS393", "MCS-394"] } },
      ],
      semester: {
        curriculumVersion: {
          isCurrent: true,
          programme: { department: { code: "ENG" } },
        },
      },
    },
    include: {
      semester: {
        include: {
          curriculumVersion: {
            include: { programme: true },
          },
        },
      },
      resources: {
        where: { category: { code: "PROJECT_ARCHIVE" } },
      },
    },
    orderBy: [
      { semester: { curriculumVersion: { programme: { code: "asc" } } } },
      { semester: { semesterNumber: "asc" } },
    ],
  });

  return (
    <div className="min-h-screen bg-surface-ground py-10">
      <div className="site-container space-y-10">
        {/* Hero Header */}
        <div className="card-hero p-8 sm:p-10 space-y-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-700/80">
            <div className="space-y-2 max-w-4xl">
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-blue-50 dark:bg-blue-950/60 text-brand-blue dark:text-blue-400 border border-blue-200 dark:border-blue-800/70 rounded-full text-xs font-bold uppercase tracking-wider">
                <FolderGit2 className="h-3.5 w-3.5 text-brand-blue dark:text-blue-400" />
                <span>Knowledge Centre & Capstone Repository</span>
              </div>
              <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-brand-navy dark:text-slate-100 tracking-tight">
                Department Knowledge Centre & Capstone Projects
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Official Invertis University capstone guidelines, IEEE format synopsis templates, evaluation rubrics, and internship handbooks for undergraduate and postgraduate engineering students.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 self-start sm:self-auto flex-shrink-0">
              <div className="bg-surface-ground border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-center">
                <span className="block text-xl font-bold text-brand-navy dark:text-slate-100">{capstoneSubjects.length}</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Capstone Courses</span>
              </div>
              <div className="bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/70 rounded-xl px-4 py-2 text-center">
                <span className="block text-xl font-bold text-brand-blue dark:text-blue-400">{uniqueTemplates.length}</span>
                <span className="text-[11px] text-brand-blue dark:text-blue-400 font-medium">Official Templates</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-1">
            <span className="flex items-center">
              <ShieldCheck className="h-3.5 w-3.5 mr-1 text-emerald-600 dark:text-emerald-400" />
              Invertis Academic Regulations 2023-2024
            </span>
            <span>•</span>
            <span className="flex items-center">
              <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-blue-600 dark:text-blue-400" />
              IEEE 2-Column Standard Synopsis
            </span>
            <span>•</span>
            <span className="flex items-center">
              <Award className="h-3.5 w-3.5 mr-1 text-purple-600 dark:text-purple-400" />
              100% Free & Open Access
            </span>
          </div>
        </div>

        {/* Resource Provenance Disclaimer */}
        <ContentNotice compact />

        {/* Capstone Milestone & Evaluation Framework */}
        <div className="card-hero p-6 md:p-8 space-y-6">
          <div>
            <h2 className="font-heading text-lg font-bold text-brand-navy dark:text-slate-100 flex items-center">
              <Calendar className="h-5 w-5 mr-2 text-brand-blue dark:text-blue-400" />
              Department Capstone Evaluation Lifecycle & Timeline
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Standardized 4-phase milestone progression for Invertis University final-year engineering projects
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-blue-100 dark:border-blue-900/70 bg-blue-50/50 dark:bg-blue-950/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-brand-blue dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50 px-2 py-0.5 rounded">Phase I • Weeks 1-3</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">20% Marks</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">IEEE 4-Page Synopsis Defense</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Formulation of problem statement, comprehensive literature survey, and Gantt chart review before the Departmental Project Committee.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/70 bg-indigo-50/50 dark:bg-indigo-950/35 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-900/50 px-2 py-0.5 rounded">Phase II • Weeks 4-7</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">30% Marks</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Architecture & Mid-Term Review</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                System Requirements Specification (SRS), UML architectural diagrams, API schemas, and interactive proof-of-concept demonstration.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-purple-100 dark:border-purple-900/70 bg-purple-50/50 dark:bg-purple-950/35 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/50 px-2 py-0.5 rounded">Phase III • Weeks 8-12</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">30% Marks</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Implementation & Verification</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Full-scale module development, unit/integration testing suite, performance benchmarking, and internal departmental code audit.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-emerald-100 dark:border-emerald-900/70 bg-emerald-50/50 dark:bg-emerald-950/35 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/50 px-2 py-0.5 rounded">Phase IV • Weeks 13-16</span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">20% Marks</span>
              </div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">Dissertation & Viva Defense</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Final hardbound thesis submission according to university formatting guidelines, external viva examination, and research paper preprint.
              </p>
            </div>
          </div>
        </div>

        {/* Official Downloadable Templates Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-brand-navy dark:text-slate-100 flex items-center">
              <FileText className="h-5 w-5 mr-2 text-brand-blue dark:text-blue-400" />
              Official Handbooks & Downloadable IEEE Templates
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">PDF-1.4 Formats</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {uniqueTemplates.map((tpl) => {
              const formattedSize = tpl.fileSizeBytes
                ? `${(tpl.fileSizeBytes / 1024).toFixed(1)} KB`
                : "PDF Guide";

              return (
                <div
                  key={tpl.id}
                  className="card-standard p-5 flex flex-col justify-between space-y-4 group hover:border-blue-400 dark:hover:border-blue-500 transition"
                >
                  <div className="space-y-2">
                    <span className="font-mono text-[10px] font-bold px-2 py-0.5 bg-blue-50 dark:bg-blue-950/60 text-brand-blue dark:text-blue-400 rounded uppercase">
                      {tpl.resourceType || "DOCUMENT"}
                    </span>

                    <h3 className="font-heading text-sm font-bold text-brand-navy dark:text-slate-100 group-hover:text-brand-blue dark:group-hover:text-blue-400 transition leading-snug">
                      {tpl.title}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      Authority: {tpl.authorName || "Faculty of Engineering & Technology"}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between">
                    <span className="text-[11px] text-slate-400 font-mono">{formattedSize}</span>

                    <a
                      href={`/api/projects/download?file=${encodeURIComponent(tpl.storedFileName)}&name=${encodeURIComponent(tpl.title)}`}
                      className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-white bg-brand-navy dark:bg-blue-600 hover:bg-brand-blue rounded-lg shadow-xs transition"
                      title="Download official PDF"
                    >
                      <Download className="h-3.5 w-3.5 mr-1" />
                      Download
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Capstone & Research Courses Directory */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-bold text-brand-navy dark:text-slate-100 flex items-center">
                <GraduationCap className="h-5 w-5 mr-2 text-brand-blue dark:text-blue-400" />
                Department Capstone, Internship & Thesis Courses
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Direct access to project workspaces, milestone timelines, and evaluation criteria
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {capstoneSubjects.map((sub) => {
              const sem = sub.semester;
              const prog = sem.curriculumVersion.programme;
              const subjectUrl = `/syllabus/${encodeURIComponent(prog.code)}/semester/${sem.semesterNumber}/${encodeURIComponent(sub.code)}`;

              return (
                <Link
                  key={sub.id}
                  href={subjectUrl}
                  className="card-standard p-5 flex flex-col justify-between space-y-3 group hover:border-blue-400 dark:hover:border-blue-500 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 bg-brand-navy dark:bg-blue-600 text-white rounded">
                        {sub.code}
                      </span>
                      <span className="text-[11px] font-semibold text-brand-blue dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-900/70 px-2 py-0.5 rounded-full">
                        {sub.subjectType}
                      </span>
                    </div>

                    <h3 className="font-heading text-sm font-bold text-brand-navy dark:text-slate-100 group-hover:text-brand-blue dark:group-hover:text-blue-400 transition">
                      {sub.name}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {prog.name} • {sem.title}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between text-xs text-brand-blue dark:text-blue-400 font-semibold group-hover:underline">
                    <span>Open Capstone Workspace</span>
                    <ArrowRight className="h-3.5 w-3.5 transition transform group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
