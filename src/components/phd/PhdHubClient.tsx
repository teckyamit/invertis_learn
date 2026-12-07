"use client";

import React, { useState } from "react";
import { 
  GraduationCap, 
  BookOpen, 
  Wrench, 
  Compass, 
  FileText, 
  Award, 
  CheckSquare, 
  Code2, 
  Briefcase 
} from "lucide-react";

import { PhdHubHeader } from "@/components/phd/PhdHubHeader";
import { PhdOverviewSection } from "@/components/phd/PhdOverviewSection";
import { PhdCourseworkSyllabus } from "@/components/phd/PhdCourseworkSyllabus";
import { PhdToolsDirectory } from "@/components/phd/PhdToolsDirectory";
import { PhdTopicExplorer } from "@/components/phd/PhdTopicExplorer";
import { PhdPublicationGuide } from "@/components/phd/PhdPublicationGuide";
import { PhdThesisVivaGuide } from "@/components/phd/PhdThesisVivaGuide";
import { PhdProgressTracker } from "@/components/phd/PhdProgressTracker";
import { PhdTutorialsSection } from "@/components/phd/PhdTutorialsSection";
import { PhdCareerGuidance } from "@/components/phd/PhdCareerGuidance";

export type PhdTabId = 
  | "overview"
  | "coursework"
  | "tools"
  | "topics"
  | "publication"
  | "thesis-viva"
  | "tracker"
  | "tutorials"
  | "career";

interface TabItem {
  id: PhdTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  shortLabel: string;
}

const TABS: TabItem[] = [
  { id: "overview", label: "Program Overview", icon: GraduationCap, shortLabel: "Overview" },
  { id: "coursework", label: "Coursework (12 Cr)", icon: BookOpen, shortLabel: "Syllabus" },
  { id: "tools", label: "Research Toolkit", icon: Wrench, shortLabel: "Toolkit" },
  { id: "topics", label: "Topic Explorer", icon: Compass, shortLabel: "Topics" },
  { id: "publication", label: "Paper Publication", icon: FileText, shortLabel: "Publishing" },
  { id: "thesis-viva", label: "Thesis & Viva Voce", icon: Award, shortLabel: "Thesis & Viva" },
  { id: "tracker", label: "Progress Tracker", icon: CheckSquare, shortLabel: "Tracker" },
  { id: "tutorials", label: "Tools Tutorials", icon: Code2, shortLabel: "Tutorials" },
  { id: "career", label: "Career Pathways", icon: Briefcase, shortLabel: "Career" }
];

export function PhdHubClient({ initialTab = "overview" }: { initialTab?: PhdTabId }) {
  const [activeTab, setActiveTab] = useState<PhdTabId>(initialTab);

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <PhdHubHeader />

      {/* Main Tab Bar Container with accessible horizontal scroll */}
      <div className="sticky top-16 z-30 bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-md py-2.5 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 border-y border-slate-200/80 dark:border-slate-700/80 shadow-2xs relative">
        {/* Desktop / Mobile Scrollable Tabs with clear affordance */}
        <div 
          role="tablist" 
          aria-label="Ph.D. Program Guidance Sections"
          className="flex items-center gap-1.5 overflow-x-auto py-1 scroll-smooth focus:outline-none"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  if (typeof window !== "undefined") {
                    window.history.replaceState(null, "", `#${tab.id}`);
                  }
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer shrink-0 min-h-[36px] ${
                  isActive
                    ? "bg-brand-navy dark:bg-blue-600 text-white shadow-sm ring-1 ring-brand-navy/20"
                    : "bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200/90 dark:border-slate-700/90"
                }`}
              >
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-amber-400" : "text-slate-500 dark:text-slate-400"}`} />
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden">{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panels */}
      <div className="transition-opacity duration-200">
        {activeTab === "overview" && <PhdOverviewSection />}
        {activeTab === "coursework" && <PhdCourseworkSyllabus />}
        {activeTab === "tools" && <PhdToolsDirectory />}
        {activeTab === "topics" && <PhdTopicExplorer />}
        {activeTab === "publication" && <PhdPublicationGuide />}
        {activeTab === "thesis-viva" && <PhdThesisVivaGuide />}
        {activeTab === "tracker" && <PhdProgressTracker />}
        {activeTab === "tutorials" && <PhdTutorialsSection />}
        {activeTab === "career" && <PhdCareerGuidance />}
      </div>
    </div>
  );
}

