import { resolveProgrammeRoute } from "@/lib/programme-route";
import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Breadcrumbs } from "@/components/syllabus/Breadcrumbs";
import { ChevronLeft, FlaskConical, ArrowRight, BookOpen, Clock, ListOrdered } from "lucide-react";

interface PageProps {
  params: Promise<{
    programmeCode: string;
    semesterNumber: string;
  }>;
  searchParams?: Promise<{
    entry?: string;
  }>;
}

export const dynamic = "force-dynamic";

export default async function LabsSemesterSubjectsPage({ params: paramsPromise, searchParams: searchParamsPromise }: PageProps) {
  const params = await paramsPromise;
  const searchParams = searchParamsPromise ? await searchParamsPromise : undefined;
  const programmeCode = params.programmeCode;
  const semNum = Number(params.semesterNumber);

  if (!Number.isInteger(semNum) || semNum < 1 || semNum > 12) {
    notFound();
  }

  const { programme: requestedProgramme, parentCode } = await resolveProgrammeRoute(programmeCode, semNum, searchParams?.entry);
  const curriculumProgramme = await db.programme.findUnique({
    where: { code: parentCode, isActive: true },
    include: {
      curriculumVersions: {
        where: { isCurrent: true },
        include: {
          semesters: {
            where: { semesterNumber: semNum },
            include: {
              subjects: {
                where: {
                  isActive: true,
                  OR: [
                    { subjectType: "PRACTICAL" },
                    { practicalHours: { gt: 0 } }
                  ]
                },
                include: {
                  resources: {
                    where: {
                      category: { code: "LAB_MANUAL" },
                      isPublished: true,
                    },
                  },
                },
                orderBy: { code: "asc" },
              },
            },
          },
        },
      },
    },
  });

  if (!curriculumProgramme) {
    notFound();
  }

  const programme = requestedProgramme;
  const currentCurriculum = curriculumProgramme.curriculumVersions[0];
  const semester = currentCurriculum?.semesters[0];

  if (!semester) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-surface-ground py-8">
      <div className="site-container space-y-6">
        {/* Navigation Breadcrumbs */}
        <Breadcrumbs
          items={[
            { label: "Lab Manuals", href: "/labs" },
            { label: programme.code, href: `/labs/${encodeURIComponent(programme.code)}` },
            { label: semester.title },
          ]}
        />

        {/* Back Link */}
        <Link
          href={`/labs/${encodeURIComponent(programme.code)}`}
          className="inline-flex items-center text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-brand-blue dark:hover:text-blue-400 transition"
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Back to {programme.code} Semesters
        </Link>

        {/* Semester Header Card */}
        <div className="card-hero p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2 text-xs font-bold text-brand-blue dark:text-blue-400 uppercase tracking-wider mb-2">
                <span>{programme.name}</span>
                <span>•</span>
                <span>{semester.title}</span>
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-brand-navy dark:text-slate-100 tracking-tight">
                {semester.title} Practical Laboratories
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Select a laboratory course to access official experiment lists, PDF manuals, code templates, and viva questions.
              </p>
            </div>
          </div>
        </div>

        {/* Practical Subject Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {semester.subjects.map((sub) => {
            const manualsCount = sub.resources.length;
            let experimentsCount = 0;
            if (sub.syllabusDetails) {
              try {
                const parsed = JSON.parse(sub.syllabusDetails);
                if (parsed.labExperiments) {
                  experimentsCount = parsed.labExperiments.length;
                }
              } catch (e) {}
            }

            return (
              <div
                key={sub.id}
                className="card-standard p-5 flex flex-col justify-between group hover:border-blue-400 dark:hover:border-blue-500 transition"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold px-2.5 py-1 bg-brand-navy dark:bg-blue-600 text-white rounded-md tracking-wider">
                      {sub.code}
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-brand-blue dark:text-blue-400 border border-blue-200 dark:border-blue-800/70">
                      {sub.credits} Credits
                    </span>
                  </div>

                  <div>
                    <h3 className="font-heading text-base font-bold text-brand-navy dark:text-slate-100 group-hover:text-brand-blue dark:group-hover:text-blue-400 transition leading-snug">
                      {sub.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>Practical: {sub.practicalHours} Hours/Week</span>
                    </p>
                  </div>

                  {experimentsCount > 0 && (
                    <div className="p-2.5 bg-surface-ground rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-center justify-between">
                      <span className="flex items-center">
                        <ListOrdered className="h-3.5 w-3.5 mr-1.5 text-brand-blue dark:text-blue-400" />
                        Prescribed Exercises
                      </span>
                      <span className="font-mono font-bold text-brand-navy dark:text-slate-100">
                        {experimentsCount} Experiments
                      </span>
                    </div>
                  )}
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-700/80 flex items-center justify-between text-xs">
                  {manualsCount > 0 ? (
                    <span className="font-semibold text-brand-blue dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 rounded text-[11px]">
                      {manualsCount} Manuals & Guides
                    </span>
                  ) : (
                    <span className="text-slate-400 text-[11px]">Under Review</span>
                  )}

                  <Link
                    href={`/syllabus/${encodeURIComponent(programme.code)}/semester/${semester.semesterNumber}/${encodeURIComponent(sub.code)}`}
                    className="inline-flex items-center text-xs font-semibold text-brand-blue dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300"
                  >
                    <span>Open Lab Workspace</span>
                    <ArrowRight className="h-3.5 w-3.5 ml-1 transition group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

